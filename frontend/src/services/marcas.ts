const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export interface MarcaItem {
  id: number;
  nombre: string;
  canales: any[];
}

export async function fetchMarcas(): Promise<MarcaItem[]> {
  const res = await fetch(`${API_URL}/marcas`);
  if (!res.ok) {
    throw new Error("Error al cargar las marcas.");
  }
  return res.json();
}

export async function createMarca(nombre: string): Promise<MarcaItem> {
  const res = await fetch(`${API_URL}/marcas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nombre }),
  });
  if (!res.ok) {
    throw new Error("Error al crear la marca.");
  }
  return res.json();
}

export async function asociarCanalAMarca(marcaId: number, canalId: number) {
  const res = await fetch(`${API_URL}/marcas/${marcaId}/canales`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ canalId }),
  });
  if (!res.ok) {
    throw new Error("Error al asociar el canal a la marca.");
  }
  return res.json();
}
