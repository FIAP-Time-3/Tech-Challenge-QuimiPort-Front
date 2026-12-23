'use client';

import { useEffect, useState } from 'react';
import { Feedback } from '@/shared/components/feedback/Feedback';
import {
  clearCargaMessage,
  readCargaMessage,
} from '@/shared/navigation/navigationFlash.storage';

// Mostra (uma única vez) a mensagem deixada por outra tela antes do redirecionamento,
// por exemplo "Carga registrada com sucesso" depois do cadastro.
// Só renderiza dentro do ProtectedRoute (depois da sessão validada no cliente),
// por isso ler o sessionStorage no estado inicial não gera diferença na hidratação.
const CargaMensagemFlash = () => {
  const [mensagem] = useState(() => readCargaMessage());

  useEffect(() => {
    clearCargaMessage();
  }, []);

  if (!mensagem) return null;
  return <Feedback variant="success">{mensagem}</Feedback>;
};

export default CargaMensagemFlash;
