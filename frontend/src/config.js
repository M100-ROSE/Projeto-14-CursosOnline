const config = {
  appName: "Cursos Online",
  description: "Cursos Online — cursos, aulas e cálculo de progresso.",
  tagline: "Ensino a distância",
  resource: {
    route: "/cursos",
    listPath: "/api/cursos",
    label: "Cursos",
    subtitle: "Cursos disponíveis",
    fields: [
      { name: "titulo", label: "Título", required: true },
      { name: "categoria", label: "Categoria", required: true },
      { name: "cargaHoraria", label: "Carga Horária", type: "number" },
      { name: "preco", label: "Preço (R$)", type: "number" }
    ],
    columns: [
      { key: "titulo", label: "Título" },
      { key: "categoria", label: "Categoria" },
      { key: "cargaHoraria", label: "Carga Horária" },
      { key: "preco", label: "Preço" }
    ],
    cards: [
      { label: "Módulos", value: "3", hint: "Cursos, aulas, progresso" },
      { label: "Diferencial", value: "Progresso", hint: "cálculo de conclusão" }
    ]
  }
};
export default config;