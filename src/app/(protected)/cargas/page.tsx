'use client';
import { useEffect, useState } from 'react';
import FiltersShipment from '../../../shared/components/cargas/filtersShipment';
import { listarCargasQuimicas } from '../../../modules/cargaQuimica/services/cargaQuimica.service';
import { CargaQuimica } from '../../../modules/cargaQuimica/models/cargaQuimica';
import Link from 'next/link';

const CargasPage = () => {
  const [cargas, setCargas] = useState<CargaQuimica[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listarCargasQuimicas()
      .then((data) => {
        setCargas(data);
      })
      .finally(() => {
        setLoading(false);
      })
      .catch((error: unknown) => {
        setError('Erro ao carregar as cargas químicas.');
      });
  }, []);

  return (
    <div className="flex flex-col gap-2">
      {/* Filtros */}
      <FiltersShipment />

      {/* Lista de Cargas */}
      {loading && <p>Carregando...</p>}
      {error && <p>{error}</p>}
      {cargas.length > 0 ? (
        <ul>
          {cargas.map((carga) => (
            <Link href={`/cargas/${carga.id}`} key={carga.id} passHref>
              <li>
                {carga.codigo} - {carga.produtoQuimico.nome} -{' '}
                {carga.statusCarga}
              </li>
            </Link>
          ))}
        </ul>
      ) : (
        <p>Nenhuma carga encontrada.</p>
      )}
    </div>
  );
};

export default CargasPage;
