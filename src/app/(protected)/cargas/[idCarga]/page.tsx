'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { buscarCargaQuimica } from '../../../../modules/cargaQuimica/services/cargaQuimica.service';
import { CargaQuimica } from '../../../../modules/cargaQuimica/models/cargaQuimica';

const InfoCargaPage = () => {
  const { idCarga } = useParams();
  const [loading, setLoading] = useState(true);
  const [cargaInfo, setCargaInfo] = useState<CargaQuimica | null>(null);

  useEffect(() => {
    buscarCargaQuimica(Number(idCarga))
      .then((data) => setCargaInfo(data))
      .finally(() => setLoading(false))
      .catch((error: unknown) => {
        console.error('Erro ao carregar a carga química:', error);
      });
  }, [idCarga]);

  if (loading) {
    return <p>Carregando informações da carga...</p>;
  }

  if (!cargaInfo) {
    return <p>Carga não encontrada.</p>;
  }

  return <div>InfoCargaPage {cargaInfo.codigo}</div>;
};

export default InfoCargaPage;
