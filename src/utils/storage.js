const NAMESPACE = 'financas-plus';

export const loadFromStorage = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(`${NAMESPACE}:${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`Falha ao carregar "${key}" do localStorage`, error);
    return fallback;
  }
};

export const saveToStorage = (key, value) => {
  try {
    window.localStorage.setItem(`${NAMESPACE}:${key}`, JSON.stringify(value));
  } catch (error) {
    console.warn(`Falha ao salvar "${key}" no localStorage`, error);
  }
};
