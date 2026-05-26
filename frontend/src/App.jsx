import { useState, useEffect } from 'react';

const BASE = '';

export default function App() {
  const [secretCode, setSecretCode] = useState('abc123');
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [documentos, setDocumentos] = useState([]);
  const [healthOk, setHealthOk] = useState(null);

  useEffect(() => {
    fetch(`${BASE}/health`)
      .then(r => r.json())
      .then(() => setHealthOk(true))
      .catch(() => setHealthOk(false));

    fetch(`${BASE}/documentos`)
      .then(r => r.json())
      .then(d => setDocumentos(d))
      .catch(() => {});
  }, []);

  const simularValidar = async () => {
    setCarregando(true);
    setResultado(null);
    setErro(null);
    try {
      const url = `${BASE}/validar/documento?_format=${encodeURIComponent('application/validador-iti+json')}&_secretCode=${encodeURIComponent(secretCode)}`;
      const res = await fetch(url);
      const json = await res.json();
      if (!res.ok) setErro(json);
      else setResultado(json);
    } catch (e) {
      setErro({ error: 'Falha ao conectar no servidor backend.' });
    } finally {
      setCarregando(false);
    }
  };

  const urlSimulada = `http://localhost:3000/validar/documento?_format=application%2Fvalidador-iti%2Bjson&_secretCode=${encodeURIComponent(secretCode)}`;

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#01696f"/>
            <path d="M8 16l5 5 11-10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={styles.headerTitle}>VALIDAR ITI — Demo</span>
          <span style={{ ...styles.badge, background: healthOk === null ? '#eee' : healthOk ? '#d4efcc' : '#f8d7d7', color: healthOk === null ? '#888' : healthOk ? '#2a7a1a' : '#a00' }}>
            {healthOk === null ? '...' : healthOk ? 'Backend online' : 'Backend offline'}
          </span>
        </div>
      </header>

      <main style={styles.main}>
        <section style={styles.card}>
          <h2 style={styles.h2}>Como funciona</h2>
          <p style={styles.p}>O VALIDAR ITI <strong>não expõe uma API pública</strong> para você consultar. O fluxo é o inverso: ele <strong>consome a sua API</strong> quando um usuário escaneia o QR Code do documento.</p>
          <div style={styles.flowBox}>
            {['Documento assinado com QR Code', 'Usuário escaneia o QR Code', 'VALIDAR faz GET na sua URL', 'Sua API retorna JSON com URL do PDF', 'VALIDAR baixa e valida o PDF'].map((step, i) => (
              <div key={i} style={styles.flowStep}>
                <span style={styles.flowNum}>{i + 1}</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </section>

        <section style={styles.card}>
          <h2 style={styles.h2}>Simular chamada do VALIDAR</h2>
          <p style={styles.p}>Digite um <code style={styles.code}>_secretCode</code> e clique em simular para ver a resposta da sua API.</p>

          {documentos.length > 0 && (
            <div style={styles.chips}>
              {documentos.map(d => (
                <button key={d.id} style={{ ...styles.chip, ...(secretCode === d.id ? styles.chipActive : {}) }} onClick={() => setSecretCode(d.id)}>
                  {d.id}
                </button>
              ))}
            </div>
          )}

          <div style={styles.inputRow}>
            <input
              style={styles.input}
              value={secretCode}
              onChange={e => setSecretCode(e.target.value)}
              placeholder="Ex: abc123"
            />
            <button style={styles.btn} onClick={simularValidar} disabled={carregando}>
              {carregando ? 'Consultando...' : 'Simular VALIDAR'}
            </button>
          </div>

          <div style={styles.urlBox}>
            <span style={styles.urlLabel}>URL gerada (colocar no QR Code):</span>
            <code style={styles.urlCode}>{urlSimulada}</code>
          </div>

          {resultado && (
            <div style={styles.resultOk}>
              <div style={styles.resultLabel}>✅ Resposta do servidor</div>
              <pre style={styles.pre}>{JSON.stringify(resultado, null, 2)}</pre>
            </div>
          )}

          {erro && (
            <div style={styles.resultErr}>
              <div style={styles.resultLabel}>❌ Erro</div>
              <pre style={styles.pre}>{JSON.stringify(erro, null, 2)}</pre>
            </div>
          )}
        </section>

        <section style={styles.card}>
          <h2 style={styles.h2}>Formato da resposta</h2>
          <p style={styles.p}>Sua API <strong>deve</strong> retornar este JSON para que o VALIDAR consiga encontrar e validar o PDF:</p>
          <pre style={{ ...styles.pre, background: '#f4f8f4' }}>{
`{
  "version": "1.0.0",
  "prescription": {
    "signatureFiles": [
      {
        "url": "https://seu-dominio.gov.br/documento.pdf"
      }
    ]
  }
}`}
          </pre>
          <ul style={styles.ul}>
            <li>A URL do PDF deve ser acessível publicamente via HTTPS</li>
            <li>O PDF deve estar assinado com certificado ICP-Brasil</li>
            <li>Recomenda-se DocMDP com P=2 para preservar as assinaturas</li>
          </ul>
        </section>
      </main>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f7f6f2', fontFamily: 'system-ui, sans-serif', color: '#28251d' },
  header: { background: '#01696f', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' },
  headerInner: { maxWidth: 900, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12, height: 60 },
  headerTitle: { color: '#fff', fontWeight: 700, fontSize: 18, flex: 1 },
  badge: { fontSize: 12, padding: '4px 10px', borderRadius: 999, fontWeight: 600 },
  main: { maxWidth: 900, margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: 24 },
  card: { background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  h2: { fontSize: 20, fontWeight: 700, marginBottom: 12, marginTop: 0 },
  p: { fontSize: 15, lineHeight: 1.6, marginBottom: 16, maxWidth: '70ch' },
  flowBox: { display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 },
  flowStep: { display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 },
  flowNum: { background: '#01696f', color: '#fff', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0, fontSize: 13 },
  chips: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 },
  chip: { background: '#f0f0ec', border: '1px solid #ddd', borderRadius: 999, padding: '4px 14px', fontSize: 13, cursor: 'pointer', fontWeight: 500 },
  chipActive: { background: '#cedcd8', borderColor: '#01696f', color: '#01696f' },
  inputRow: { display: 'flex', gap: 10, marginBottom: 16 },
  input: { flex: 1, padding: '10px 14px', borderRadius: 8, border: '1.5px solid #d4d1ca', fontSize: 15, outline: 'none' },
  btn: { background: '#01696f', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 22px', fontWeight: 700, fontSize: 15, cursor: 'pointer' },
  urlBox: { background: '#f4f8f4', border: '1px solid #d0e4d8', borderRadius: 8, padding: '12px 14px', marginBottom: 16 },
  urlLabel: { fontSize: 12, color: '#7a7974', display: 'block', marginBottom: 4 },
  urlCode: { fontSize: 12, wordBreak: 'break-all', color: '#0c4e54' },
  resultOk: { background: '#f4faf4', border: '1px solid #b2d8b0', borderRadius: 8, padding: 16 },
  resultErr: { background: '#fff4f4', border: '1px solid #f0b2b2', borderRadius: 8, padding: 16 },
  resultLabel: { fontWeight: 700, marginBottom: 8, fontSize: 14 },
  pre: { margin: 0, fontSize: 13, lineHeight: 1.6, overflowX: 'auto', background: '#f9f9f6', padding: 12, borderRadius: 6 },
  code: { background: '#f0f0ec', padding: '2px 6px', borderRadius: 4, fontSize: 14 },
  ul: { margin: '12px 0 0 0', paddingLeft: 20, fontSize: 14, lineHeight: 1.8 }
};
