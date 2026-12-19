// What a quote request says and who gets it. Shared by the website and the server.
import { contacts } from '../data/catalog';
import type { Contact } from '../types';

/** Clubs and everyone else go to Michael, schools go to Andy. */
export const audiences = [
  { id: 'club', name: 'Club or team', noun: 'Club name', contact: contacts.teamwear },
  { id: 'school', name: 'School', noun: 'School name', contact: contacts.equipment },
  { id: 'other', name: 'Business or other', noun: 'Business or group name', contact: contacts.teamwear },
] as const;
export type Audience = (typeof audiences)[number]['id'];

export const needs = ['Uniforms and teamwear', 'Sports equipment', 'Printing', 'Online shop'] as const;

export interface QuoteFields {
  audience: string; needs: string[];
  name: string; team: string; email: string; phone: string;
  qty: string; date: string; message: string;
}
export interface Quote { contact: Contact; subject: string; text: string; replyTo: string }

const line = (value: unknown, max = 150) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
export const isEmail = (value: string) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(value);

/** Builds the email, or returns null if something needed is missing. */
export function buildQuote(fields: Partial<Record<keyof QuoteFields, unknown>>): Quote | null {
  const audience = audiences.find(item => item.id === fields.audience);
  const name = line(fields.name), team = line(fields.team), email = line(fields.email);
  const message = typeof fields.message === 'string' ? fields.message.trim().slice(0, 3000) : '';
  if (!audience || !name || !team || !isEmail(email) || !message) return null;
  const chosen = Array.isArray(fields.needs) ? needs.filter(need => (fields.needs as unknown[]).includes(need)) : [];
  const details = [
    [audience.noun, team], ['Name', name], ['Email', email], ['Phone', line(fields.phone, 30)],
    ['Needs', chosen.join(', ')], ['Quantity', line(fields.qty, 10)], ['Needed by', line(fields.date, 10)],
  ].filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return {
    contact: audience.contact, replyTo: email,
    subject: `${audience.id === 'school' ? 'School' : audience.id === 'club' ? 'Club' : 'Business'} quote request from ${team}`,
    text: [`Hi ${audience.contact.name.split(' ')[0]},`, '', message, '', ...details].join('\n'),
  };
}
