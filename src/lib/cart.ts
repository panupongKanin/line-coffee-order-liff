import type { CartLine, Menu, MenuItem, MenuOption } from '@shared/types';

export interface SheetState {
  item: MenuItem;
  temp: string;
  size: string;
  sweet: string;
  addons: string[];
  qty: number;
}

const optAdd = (list: MenuOption[], id: string | null): number => list.find((o) => o.id === id)?.add ?? 0;
const optLabel = (list: MenuOption[], id: string | null): string => list.find((o) => o.id === id)?.label ?? '';

export function sheetUnit(menu: Menu, s: SheetState): number {
  if (!s.item.customizable) return s.item.price;
  const o = menu.options;
  return s.item.price + optAdd(o.temp, s.temp) + optAdd(o.size, s.size) + optAdd(o.sweet, s.sweet) + s.addons.reduce((sum, a) => sum + optAdd(o.addons, a), 0);
}

export function lineFromSheet(menu: Menu, s: SheetState): CartLine {
  const o = menu.options;
  const optionText = s.item.customizable
    ? [optLabel(o.temp, s.temp), optLabel(o.size, s.size), optLabel(o.sweet, s.sweet), ...s.addons.map((a) => optLabel(o.addons, a))].join(' · ')
    : '';
  const unit = s.item.customizable ? sheetUnit(menu, s) : s.item.price;
  const key = JSON.stringify([s.item.id, s.temp, s.size, s.sweet, [...s.addons].sort()]);
  return {
    key,
    itemId: s.item.id,
    name: s.item.name,
    emoji: s.item.emoji,
    temp: s.item.customizable ? s.temp : null,
    size: s.item.customizable ? s.size : null,
    sweet: s.item.customizable ? s.sweet : null,
    addons: s.item.customizable ? [...s.addons] : [],
    qty: s.qty,
    unit,
    optionText,
  };
}

export function mergeIntoCart(cart: CartLine[], line: CartLine): CartLine[] {
  const idx = cart.findIndex((l) => l.key === line.key);
  if (idx < 0) return [...cart, line];
  const next = [...cart];
  next[idx] = { ...next[idx], qty: Math.min(20, next[idx].qty + line.qty) };
  return next;
}

export const cartCount = (cart: CartLine[]): number => cart.reduce((s, l) => s + l.qty, 0);
export const cartTotal = (cart: CartLine[]): number => cart.reduce((s, l) => s + l.unit * l.qty, 0);
