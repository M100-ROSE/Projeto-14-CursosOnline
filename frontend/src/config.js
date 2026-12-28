const config = {
  appName: "Cursos Online",
  description: "Cursos Online — cursos, aulas, inscrições e acompanhamento de progresso.",
  tagline: "Ensino a distância",
  resource: {
    route: "/cursos",
    listPath: "/api/courses",
    label: "Cursos",
    subtitle: "Cursos disponíveis",
    fields: [
      { name: "title", label: "Título", required: true },
      { name: "description", label: "Descrição" },
      {
        name: "category",
        label: "Categoria",
        type: "select",
        options: ["eletronico", "moveis", "alimentos", "vestuario", "oficina", "outros"],
        default: "outros"
      },
      { name: "credits", label: "Créditos", type: "number" },
      { name: "price", label: "Preço (R$)", type: "number" }
    ],
    columns: [
      { key: "title", label: "Título" },
      { key: "category", label: "Categoria" },
      { key: "credits", label: "Créditos" },
      { key: "price", label: "Preço" }
    ]
  },
  dashboardCards: [
    { label: "Módulos", value: "5", hint: "Cursos, aulas, inscrições, progresso e estoque" },
    { label: "Diferencial", value: "NestJS", hint: "API REST com guard JWT nativo" }
  ]
};
export default config;
