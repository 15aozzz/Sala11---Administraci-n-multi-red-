"use client";

import { useEffect, useState } from "react";
import { fetchMarcas, createMarca, asociarCanalAMarca, MarcaItem } from "@/services/marcas";
import { fetchChannels } from "@/services/api";
import { ChannelSummary } from "@/types/youtube";

export default function MarcasPage() {
  const [marcas, setMarcas] = useState<MarcaItem[]>([]);
  const [canales, setCanales] = useState<ChannelSummary[]>([]);
  const [newMarcaName, setNewMarcaName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  // States para asociar canal a marca
  const [selectedCanales, setSelectedCanales] = useState<{ [marcaId: number]: string }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [marcasData, canalesData] = await Promise.all([
        fetchMarcas(),
        fetchChannels(),
      ]);
      setMarcas(marcasData);
      setCanales(canalesData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateMarca = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMarcaName.trim()) return;
    try {
      await createMarca(newMarcaName);
      setNewMarcaName("");
      loadData(); // Recargar la lista
    } catch (error) {
      alert("Error al crear la marca");
    }
  };

  const handleAsociarCanal = async (marcaId: number) => {
    const canalIdStr = selectedCanales[marcaId];
    if (!canalIdStr) return;
    
    try {
      await asociarCanalAMarca(marcaId, Number(canalIdStr));
      // Limpiar selección de esta marca
      setSelectedCanales(prev => ({ ...prev, [marcaId]: "" }));
      loadData(); // Recargar la lista
      alert("Canal asociado exitosamente");
    } catch (error) {
      alert("Error al asociar el canal");
    }
  };

  if (isLoading) {
    return <div className="text-center py-20 text-slate-500 font-bold">Cargando marcas...</div>;
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">
          Gestión de Marcas
        </h2>
        <p className="text-xs text-slate-500">Agrupa canales bajo marcas comerciales.</p>
      </header>

      {/* Formulario Crear Marca */}
      <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4">Crear Nueva Marca</h3>
        <form onSubmit={handleCreateMarca} className="flex gap-4">
          <input
            type="text"
            placeholder="Nombre de la marca (ej. FEASTABLES)"
            value={newMarcaName}
            onChange={(e) => setNewMarcaName(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-sm transition-all"
          >
            Crear Marca
          </button>
        </form>
      </section>

      {/* Lista de Marcas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {marcas.map((marca) => (
          <div key={marca.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h4 className="font-bold text-lg text-slate-800">{marca.nombre}</h4>
              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">
                ID: {marca.id}
              </span>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-500 mb-2">Canales Asociados ({marca.canales?.length || 0}):</p>
              {marca.canales && marca.canales.length > 0 ? (
                <ul className="space-y-2">
                  {marca.canales.map((relacion) => (
                    <li key={relacion.canal.id} className="text-sm bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 flex justify-between items-center">
                      <span className="font-semibold text-slate-700">{relacion.canal.name}</span>
                      <span className="text-xs text-slate-400">{relacion.canal.platform}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400 italic">No hay canales asociados aún.</p>
              )}
            </div>

            {/* Selector para agregar canal */}
            <div className="mt-auto pt-4 border-t border-slate-100 flex gap-2">
              <select
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={selectedCanales[marca.id] || ""}
                onChange={(e) => setSelectedCanales(prev => ({ ...prev, [marca.id]: e.target.value }))}
              >
                <option value="">Selecciona un canal para asociar...</option>
                {canales.map((c) => (
                  <option key={c.id} value={c.internalId}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleAsociarCanal(marca.id)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-all"
              >
                Asociar
              </button>
            </div>
          </div>
        ))}
        {marcas.length === 0 && (
          <p className="text-sm text-slate-500 col-span-2 text-center py-10">No hay marcas registradas.</p>
        )}
      </div>
    </div>
  );
}
