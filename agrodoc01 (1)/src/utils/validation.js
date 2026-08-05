// Utility for real-time field validations across forms

export function isForbiddenCountry(str) {
  if (!str) return false;
  const lower = String(str).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return (
    lower.includes('espana') ||
    lower.includes('spain') ||
    lower.includes('canada') ||
    lower.includes('paises bajos') ||
    lower.includes('holanda') ||
    lower.includes('netherlands')
  );
}

export function validateTextField(value) {
  if (!value) return '';
  if (/[0-9]/.test(value)) {
    return '⚠️ Este campo solo debe contener letras (sin números).';
  }
  return '';
}

export function validateNumericField(value) {
  if (!value) return '';
  if (/[^0-9.]/.test(value)) {
    return '⚠️ Este campo solo debe contener números.';
  }
  return '';
}

export function validateIntegerField(value) {
  if (!value) return '';
  if (/[^0-9]/.test(value)) {
    return '⚠️ Este campo solo debe contener números enteros.';
  }
  return '';
}

export function validatePhoneField(value) {
  if (!value) return '';
  if (/[^0-9+\s()-]/.test(value)) {
    return '⚠️ Teléfono inválido. Solo números, espacios y los símbolos +, -';
  }
  return '';
}

export function validateEmailField(value) {
  if (!value) return '';
  if (!value.includes('@') || !value.includes('.')) {
    return '⚠️ Formato de correo electrónico no válido.';
  }
  return '';
}

export function isDocForbidden(doc) {
  if (!doc) return false;
  const pais = doc.pais_destino || doc.data?.pais || doc.data?.pais_destino || '';
  const client = doc.cliente || doc.data?.cliente || doc.data?.client || doc.data?.consignee || '';
  const exportadora = doc.exportadora || doc.data?.exportadora || doc.data?.marcacion || '';
  return isForbiddenCountry(pais) || isForbiddenCountry(client) || isForbiddenCountry(exportadora);
}

export function purgeForbiddenDataFromLocalStorage() {
  try {
    // Purge forbidden clients
    const savedClients = localStorage.getItem('clients_registry_v1');
    if (savedClients) {
      const clients = JSON.parse(savedClients);
      if (Array.isArray(clients)) {
        const cleanedClients = clients.filter(c => 
          !isForbiddenCountry(c.country) && 
          !isForbiddenCountry(c.notes) && 
          !isForbiddenCountry(c.name)
        );
        if (cleanedClients.length !== clients.length) {
          localStorage.setItem('clients_registry_v1', JSON.stringify(cleanedClients));
        }
      }
    }

    // Purge forbidden documents
    const savedDocs = localStorage.getItem('printed_documents');
    if (savedDocs) {
      const docs = JSON.parse(savedDocs);
      if (Array.isArray(docs)) {
        const cleanedDocs = docs.filter(doc => !isDocForbidden(doc));
        if (cleanedDocs.length !== docs.length) {
          localStorage.setItem('printed_documents', JSON.stringify(cleanedDocs));
        }
      }
    }
  } catch (err) {
    console.error('Error purging forbidden data:', err);
  }
}

export function notifyDataChanged() {
  purgeForbiddenDataFromLocalStorage();
  window.dispatchEvent(new CustomEvent('agrodocs_data_changed'));
  window.dispatchEvent(new Event('storage'));
}
