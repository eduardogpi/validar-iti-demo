require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// -------------------------------------------------------------------
// Base de dados simulada de documentos
// Em produção, substitua por consulta ao seu banco de dados
// -------------------------------------------------------------------
const documentos = {
  abc123: {
    id: 'abc123',
    titulo: 'Contrato Social Assinado',
    pdfUrl: 'https://seu-dominio.gov.br/documentos/contrato-social-assinado.pdf',
    expiresAt: null // null = sem expiração; use Date.now() + ms para expirar
  },
  nf2026001: {
    id: 'nf2026001',
    titulo: 'Nota Fiscal Eletrônica 2026/001',
    pdfUrl: 'https://seu-dominio.gov.br/documentos/nfe-2026-001.pdf',
    expiresAt: null
  },
  contrato456: {
    id: 'contrato456',
    titulo: 'Contrato de Prestação de Serviços',
    pdfUrl: 'https://seu-dominio.gov.br/documentos/contrato-servicos.pdf',
    expiresAt: null
  }
};

// -------------------------------------------------------------------
// Endpoint principal — consumido pelo VALIDAR ITI
//
// O VALIDAR acessa esta URL quando o usuário escaneia o QR Code:
//   GET /validar/documento?_format=application/validador-iti+json&_secretCode=abc123
// -------------------------------------------------------------------
app.get('/validar/documento', (req, res) => {
  const { _format, _secretCode } = req.query;

  // 1. Valida o _format obrigatório
  if (_format !== 'application/validador-iti+json') {
    return res.status(400).json({
      error: 'Parâmetro _format inválido ou ausente.',
      expected: 'application/validador-iti+json'
    });
  }

  // 2. Valida a presença do código
  if (!_secretCode) {
    return res.status(400).json({
      error: 'Parâmetro _secretCode é obrigatório.'
    });
  }

  // 3. Localiza o documento
  const documento = documentos[_secretCode];

  if (!documento) {
    return res.status(404).json({
      error: 'Documento não encontrado para o código informado.'
    });
  }

  // 4. Verifica expiração (opcional)
  if (documento.expiresAt && Date.now() > documento.expiresAt) {
    return res.status(410).json({
      error: 'O link de validação deste documento expirou.'
    });
  }

  // 5. Retorna no formato esperado pelo VALIDAR ITI
  return res.json({
    version: '1.0.0',
    prescription: {
      signatureFiles: [
        {
          url: documento.pdfUrl
        }
      ]
    },
    // Campo extra para auditoria interna (ignorado pelo VALIDAR)
    meta: {
      id: documento.id,
      titulo: documento.titulo,
      consultadoEm: new Date().toISOString()
    }
  });
});

// -------------------------------------------------------------------
// Endpoint de healthcheck
// -------------------------------------------------------------------
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// -------------------------------------------------------------------
// Endpoint auxiliar: lista documentos disponíveis (apenas em dev)
// Em produção, remova ou proteja com autenticação
// -------------------------------------------------------------------
app.get('/documentos', (_req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Não disponível em produção.' });
  }
  return res.json(Object.values(documentos).map(d => ({
    id: d.id,
    titulo: d.titulo,
    urlValidar: `http://localhost:${PORT}/validar/documento?_format=application%2Fvalidador-iti%2Bjson&_secretCode=${d.id}`
  })));
});

app.listen(PORT, () => {
  console.log(`✅ Servidor VALIDAR ITI rodando em http://localhost:${PORT}`);
  console.log(`📋 Teste: http://localhost:${PORT}/validar/documento?_format=application%2Fvalidador-iti%2Bjson&_secretCode=abc123`);
});
