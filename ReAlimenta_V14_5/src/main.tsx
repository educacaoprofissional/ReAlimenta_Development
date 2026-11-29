/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <footer className="realimenta-credit" aria-label="Créditos do projeto">
      <strong>ReAlimenta</strong>
      <span>Concepção, arquitetura, desenvolvimento tecnológico e orientação acadêmica</span>
      <strong>Profa. Me. Mônica de Souza Oliveira do Nascimento</strong>
      <span>Desenvolvimento assistido por inteligência artificial · Projeto acadêmico com participação estudantil</span>
      <small>2026 · V14.5 · Identificação de contribuições intelectuais</small>
    </footer>
  </React.StrictMode>,
)
