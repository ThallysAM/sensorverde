import { useEffect, useState } from 'react';
import { Authenticator } from '@aws-amplify/ui-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { api, getToken } from './api';

type Sensor = { id: string; nome: string; tipo: string; localizacao: string };
type Leitura = {
  dataHora: string; umidade: number; temperatura: number;
  qualidadeAr: number; alertas: string[];
};

const rand = (min: number, max: number) => Math.round(min + Math.random() * (max - min));

function Painel({ sair }: { sair?: () => void }) {
  const [sensores, setSensores] = useState<Sensor[]>([]);
  const [atual, setAtual] = useState<Sensor | null>(null);
  const [leituras, setLeituras] = useState<Leitura[]>([]);
  const [nome, setNome] = useState('');
  const [local, setLocal] = useState('');
  const [erro, setErro] = useState('');

  const carregarSensores = () =>
    api('/sensores').then(setSensores).catch((e) => setErro(e.message));
  const carregarLeituras = (s: Sensor) =>
    api(`/sensores/${s.id}/leituras?limite=30`).then((l: Leitura[]) => setLeituras(l.reverse()));

  useEffect(() => { carregarSensores(); }, []);

  const criar = async () => {
    await api('/sensores', { method: 'POST', body: JSON.stringify({ nome, localizacao: local }) });
    setNome(''); setLocal(''); carregarSensores();
  };

  const simular = async () => {
    if (!atual) return;
    await api(`/sensores/${atual.id}/leituras`, {
      method: 'POST',
      body: JSON.stringify({ umidade: rand(5, 60), temperatura: rand(25, 42), qualidadeAr: rand(20, 150) }),
    });
    carregarLeituras(atual);
  };

  const remover = async (s: Sensor) => {
    await api(`/sensores/${s.id}`, { method: 'DELETE' });
    if (atual?.id === s.id) { setAtual(null); setLeituras([]); }
    carregarSensores();
  };

  const alertas = leituras.filter((l) => l.alertas.length);

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1>🌵 SensorVerde</h1>
      <button onClick={sair}>Sair</button>{' '}
      <button onClick={async () => { await navigator.clipboard.writeText(await getToken()); alert('Token copiado'); }}>
        Copiar token (demo)
      </button>
      {erro && <p style={{ color: 'crimson' }}>{erro}</p>}

      <h2>Novo sensor</h2>
      <input placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
      <input placeholder="Localização" value={local} onChange={(e) => setLocal(e.target.value)} />
      <button onClick={criar} disabled={!nome}>Criar</button>

      <h2>Meus sensores</h2>
      <ul>
        {sensores.map((s) => (
          <li key={s.id}>
            <button onClick={() => { setAtual(s); carregarLeituras(s); }}>{s.nome}</button>
            {' '}{s.localizacao}{' '}
            <button onClick={() => remover(s)}>🗑</button>
          </li>
        ))}
      </ul>

      {atual && (
        <>
          <h2>{atual.nome}</h2>
          <button onClick={simular}>Simular leitura</button>
          <LineChart width={800} height={300} data={leituras}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dataHora" tickFormatter={(v) => new Date(v).toLocaleTimeString()} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line dataKey="umidade" stroke="#2b8a3e" />
            <Line dataKey="temperatura" stroke="#e8590c" />
            <Line dataKey="qualidadeAr" stroke="#495057" />
          </LineChart>
          <h3>Alertas</h3>
          <ul>
            {alertas.map((l) => (
              <li key={l.dataHora}>
                {new Date(l.dataHora).toLocaleTimeString()}: {l.alertas.join(', ')}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Authenticator>
      {({ signOut }) => <Painel sair={signOut} />}
    </Authenticator>
  );
}