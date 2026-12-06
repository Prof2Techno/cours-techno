import React from 'react'

export default function CatalogueNotice({ state, error, retry }) {
  if (state === 'loading') {
    return <p className="catalogue-notice" role="status">Chargement des séquences…</p>
  }
  if (state === 'unconfigured') {
    return <p className="catalogue-notice" role="status">Les séquences seront disponibles dès que le catalogue Google Sheets sera connecté.</p>
  }
  if (state === 'error') {
    return <div className="catalogue-notice" role="alert">
      <strong>Le catalogue est indisponible.</strong><p>{error}</p>
      <button className="button secondary" onClick={retry}>Réessayer</button>
    </div>
  }
  return null
}
