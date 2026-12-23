import { describe, expect, it } from 'vitest';
import { UserRole } from '@/infrastructure/backend/dtos/user.dtos';
import { getMenuItems } from './menuItems';

describe('getMenuItems', () => {
  const defaultLocation = { pathname: '/', hash: '' };

  it('retorna lista vazia quando não há perfil autenticado', () => {
    expect(getMenuItems(defaultLocation, null)).toEqual([]);
  });

  it('exibe todas as seções e subitens administrativos para ADMINISTRADOR', () => {
    const items = getMenuItems(defaultLocation, UserRole.ADMINISTRADOR);

    expect(items.map((item) => item.label)).toEqual([
      'Visão Geral',
      'Administração',
      'Produtos Químicos',
      'Cargas Químicas',
    ]);

    const adminItem = items.find((item) => item.label === 'Administração');
    const adminChildren =
      adminItem && 'children' in adminItem ? adminItem.children : [];

    expect(adminChildren.map((child) => child.label)).toEqual([
      'Administradores',
      'Operadores',
      'Despachantes',
    ]);
  });

  it('exibe somente Despachantes dentro de Administração para OPERADOR', () => {
    const items = getMenuItems(defaultLocation, UserRole.OPERADOR);

    expect(items.map((item) => item.label)).toEqual([
      'Visão Geral',
      'Administração',
      'Produtos Químicos',
      'Cargas Químicas',
    ]);

    const adminItem = items.find((item) => item.label === 'Administração');
    const adminChildren =
      adminItem && 'children' in adminItem ? adminItem.children : [];

    expect(adminChildren.map((child) => child.label)).toEqual(['Despachantes']);
  });

  it('oculta completamente Administração para DESPACHANTE', () => {
    const items = getMenuItems(defaultLocation, UserRole.DESPACHANTE);

    expect(items.map((item) => item.label)).toEqual([
      'Visão Geral',
      'Produtos Químicos',
      'Cargas Químicas',
    ]);
  });

  it('marca o item ativo corretamente conforme pathname e hash', () => {
    const homeItems = getMenuItems(
      { pathname: '/', hash: '' },
      UserRole.ADMINISTRADOR,
    );
    const home = homeItems.find((item) => item.label === 'Visão Geral');
    expect(home && !('children' in home) ? home.active : false).toBe(true);

    const homeWithHashItems = getMenuItems(
      { pathname: '/', hash: '#resumo' },
      UserRole.ADMINISTRADOR,
    );
    const homeWithHash = homeWithHashItems.find(
      (item) => item.label === 'Visão Geral',
    );
    expect(
      homeWithHash && !('children' in homeWithHash)
        ? homeWithHash.active
        : true,
    ).toBe(false);

    const produtosItems = getMenuItems(
      { pathname: '/produtos/10/editar', hash: '' },
      UserRole.OPERADOR,
    );
    const produtos = produtosItems.find(
      (item) => item.label === 'Produtos Químicos',
    );
    expect(
      produtos && !('children' in produtos) ? produtos.active : false,
    ).toBe(true);

    const cargasItems = getMenuItems(
      { pathname: '/cargas/4/status', hash: '' },
      UserRole.DESPACHANTE,
    );
    const cargas = cargasItems.find((item) => item.label === 'Cargas Químicas');
    expect(cargas && !('children' in cargas) ? cargas.active : false).toBe(
      true,
    );

    const adminItems = getMenuItems(
      { pathname: '/administracao/despachantes', hash: '' },
      UserRole.OPERADOR,
    );
    const adminGroup = adminItems.find(
      (item) => item.label === 'Administração',
    );
    const despachantesChild =
      adminGroup && 'children' in adminGroup
        ? adminGroup.children.find((child) => child.label === 'Despachantes')
        : undefined;
    expect(despachantesChild?.active).toBe(true);
  });
});
