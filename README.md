# validar-iti-demo

Exemplo de integração com o [VALIDAR ITI](https://validar.iti.gov.br) — endpoint Node.js/Express que responde ao padrão esperado pelo serviço de validação de assinaturas eletrônicas ICP-Brasil.

## Sobre

O **VALIDAR ITI** não expõe uma API pública de consulta direta. Em vez disso, ele **consome a sua API**: ao ler um QR Code em um documento, o VALIDAR faz um `GET` na URL embutida no código, acrescentando os parâmetros `_format` e `_secretCode`, esperando um JSON com a localização do PDF assinado.

## Fluxo

```
Documento assinado → QR Code com URL sua
          ↓
Usuário escaneia → VALIDAR acessa sua URL
          ↓
Sua API responde → JSON com URL do PDF
          ↓
VALIDAR busca PDF → valida assinaturas ICP-Brasil
```

## Requisição do VALIDAR

```http
GET /validar/documento?_format=application/validador-iti+json&_secretCode=abc123
```

## Resposta esperada (JSON)

```json
{
  "version": "1.0.0",
  "prescription": {
    "signatureFiles": [
      {
        "url": "https://seu-dominio.gov.br/documentos/contrato-assinado.pdf"
      }
    ]
  }
}
```

## Como rodar

```bash
cd backend
npm install
npm start
# servidor em http://localhost:3000
```

## Testar o endpoint

```bash
curl "http://localhost:3000/validar/documento?_format=application%2Fvalidador-iti%2Bjson&_secretCode=abc123"
```

Resposta esperada:

```json
{
  "version": "1.0.0",
  "prescription": {
    "signatureFiles": [
      {
        "url": "https://seu-dominio.gov.br/documentos/contrato-social-assinado.pdf"
      }
    ]
  },
  "meta": {
    "id": "abc123",
    "titulo": "Contrato Social Assinado",
    "consultadoEm": "2026-05-26T13:00:00.000Z"
  }
}
```

## Adaptação para produção

- Substitua o objeto `documentos` por consulta ao banco de dados
- Valide a autenticidade e expiração do `_secretCode`
- Publique em HTTPS (obrigatório para o VALIDAR conseguir acessar)
- Considere gerar URLs temporárias/assinadas para o PDF
- Adicione logs de auditoria de acesso
- O PDF deve implementar **DocMDP** (`P=2`) para não invalidar a assinatura

## Estrutura

```
validar-iti-demo/
├── backend/
│   ├── server.js       # Servidor Express com a rota do VALIDAR
│   ├── package.json
│   └── .env.example
├── frontend/           # Painel React para simular e testar
│   ├── src/
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

## Referências

- [VALIDAR ITI — Guia do Desenvolvedor](https://validar.iti.gov.br/guia-desenvolvedor.html)
- [Manual de Integração — API de Assinatura gov.br](https://manual-integracao-assinatura-eletronica.servicos.gov.br)
