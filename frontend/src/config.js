const config = {
  "appName": "Cursos",
  "description": "Cursos Online — cursos, aulas, alunos e acompanhamento de progresso.",
  "tagline": "Educação online",
  "resource": {
    "route": "/cursos",
    "listPath": "/api/courses",
    "label": "Cursos",
    "subtitle": "Catálogo de cursos",
    "fields": [
      {
        "name": "title",
        "label": "Título do curso",
        "required": true
      },
      {
        "name": "description",
        "label": "Descrição"
      },
      {
        "name": "credits",
        "label": "Créditos",
        "type": "number"
      },
      {
        "name": "category",
        "label": "Categoria",
        "type": "select",
        "options": [
          "eletronico",
          "moveis",
          "alimentos",
          "vestuario",
          "oficina",
          "outros"
        ],
        "default": "outros"
      },
      {
        "name": "price",
        "label": "Preço (R$)",
        "type": "number"
      }
    ],
    "columns": [
      {
        "key": "title",
        "label": "Curso"
      },
      {
        "key": "category",
        "label": "Categoria"
      },
      {
        "key": "credits",
        "label": "Créditos"
      },
      {
        "key": "price",
        "label": "Preço"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Módulos",
      "value": "4",
      "hint": "Cursos, aulas, inscrições, progresso"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;
