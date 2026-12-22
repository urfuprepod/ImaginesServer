import { randomUUID } from 'node:crypto';
import type { EntityManager } from 'typeorm';
import { type JsonValue } from './configuration.entity';

const tableEndpoint = (resource: string) => `/api/${resource}`;
const issuesEndpoint = tableEndpoint("issues");
const authorsEndpoint = tableEndpoint("authors");

const issues: JsonValue = {
    title: "Выпуски",
    type: "table_form",
    columns: [
        { label: "Название", id: "title" },
        { label: "Описание", id: "description" },
        { label: "Ссылка", id: "link", settings: { type: "link" } },
        { label: "Авторы", id: "authors", settings: { type: "array" } },
    ],
    actions: { data: issuesEndpoint },
    links: { new_form: "issue-create", form_edit: "issue-edit" },
};

const issueFields: JsonValue[] = [
    { required: true, label: "Название", type: "text", name: "title" },
    { required: true, label: "Ссылка", type: "text", name: "link" },
    { required: false, label: "Описание", type: "textarea", name: "description" },
    {
        required: true, label: "Авторы", type: "multiselect", name: "authors",
        props: {
            optionsLink: authorsEndpoint,
            labelField: "name",
            valueField: "id",
            searchable: true,
        },
    },
];

const authorFields: JsonValue[] = [
    { required: true, label: "Имя", type: "text", name: "name" },
];

const tables: Record<string, JsonValue> = {
    issues,
    "authors": {
        title: "Авторы",
        type: "table_form",
        columns: [{ label: "Имя", id: "name" }],
        actions: { data: authorsEndpoint },
        links: { new_form: "author-create", form_edit: "author-edit" },
    },
    "author-create": {
        title: "Добавить автора",
        type: "form",
        fields: authorFields,
        actions: [{ text: "Создать", type: "submit", method: "PUT", link: authorsEndpoint }],
    },
    "author-edit": {
        title: "Редактировать автора",
        type: "form",
        fields: authorFields,
        actions: [{ text: "Сохранить", type: "submit", method: "PUT", link: `${authorsEndpoint}/{id}` }],
    },
    "issue-create": {
        title: "Добавить выпуск",
        type: "form",
        fields: issueFields,
        actions: [{ text: "Создать", type: "submit", method: "PUT", link: issuesEndpoint }],
    },
    "issue-edit": {
        title: "Редактировать выпуск",
        type: "form",
        fields: issueFields,
        actions: [{ text: "Сохранить", type: "submit", method: "PUT", link: `${issuesEndpoint}/{id}` }],
    },
};

const site: Record<string, JsonValue> = {
  router: [
    { label: "Главная", path: "/", type: "Main" },
    { label: "Выпуски", path: "/issues", type: "TableForm" },
    { label: "Администратор", path: "/admin", type: "Admin" },
],
  home: {
    sections: [
    { type: "partners", order: 1, flex: 1 },
    { type: "redactor", order: 2, flex: 1 },
    { type: "info", order: 3, flex: 2 },
    { type: "collections", order: 4, flex: 1.25 },
],
    partners: {
        title: "Журнал представлен в научных системах",
        items: [
            {
                id: "elibrary",
                name: "Научная электронная библиотека",
                link: "#",
                logo: "https://rlst.by/wp-content/uploads/2021/05/elibrary_fb.png",
            },
        ],
    },
    magazineInfo: {
    title: "О журнале",
    description: [
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
        "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    ],
    topicsTitle: "Ключевые направления",
    topics: [
        "Lorem ipsum dolor sit amet",
        "Consectetur adipiscing elit",
        "Sed do eiusmod tempor incididunt",
        "Ut labore et dolore magna aliqua",
    ],
    detailsLabel: "Подробнее о журнале",
},
    redactor: {
      avatarUrl: "/redactor.jpg",
      name: "Николай Николаевич Баранов",
      biographyLink: "https://worldhist-urfu.ru/page37570670.html",
      role: "Главный редактор",
      linkLabel: "Подробнее о редакторе"
    },
    collections: {
      image: "/books.png",
      alt: "Обложки выпусков альманаха Imagines Mundi",
      title: "Наши сборники",
      description: "Ознакомьтесь с предыдущими выпусками альманаха в разделе «Архив».",
      linkLabel: "Перейти в архив"
    },
    series: { title: "Компас серий журнала", items: [
    {
        id: "albionica",
        title: "Альбионика",
        description: "История Британских островов и стран атлантического мира.",
        href: "/archive?series=albionica",
        icon: "ship",
        linkLabel: "Перейти к выпускам",
    },
    {
        id: "germanica",
        title: "Германика",
        description: "История германских народов и германоговорящих стран.",
        href: "/archive?series=germanica",
        icon: "university",
        linkLabel: "Перейти к выпускам",
    },
    {
        id: "balkanica",
        title: "Балканика",
        description: "История Балканского региона: народы, государства, культуры.",
        href: "/archive?series=balkanica",
        icon: "church",
        linkLabel: "Перейти к выпускам",
    },
    {
        id: "intellectual-history",
        title: "Интеллектуальная история",
        description: "История идей, знаний и научных практик в пространстве культуры.",
        href: "/archive?series=intellectual-history",
        icon: "columns",
        linkLabel: "Перейти к выпускам",
    },
] }
  },
  journal: {
    title: ["Imagines", "Mundi"],
    subtitle: ["Альманах исследований", "всеобщей истории XVI—XX вв."],
    address: ["620075, г. Екатеринбург,", "ул. Тургенева, 4, ауд. 470"],
    phone: "+7 (343) 389-94-24",
    email: "mhistory2025@mail.ru",
    secretary: "imundi_urfu@mail.ru",
    departments: [
      "Уральский федеральный университет им. первого Президента России Б. Н. Ельцина",
      "Уральский гуманитарный институт",
      "Департамент «Исторический факультет»",
      "Кафедра новой и новейшей истории"
    ],
    since: 2001,
    rights: "Все права защищены. При использовании материала ссылка на альманах обязательна"
  }
};

export async function seedConfigurations(manager: EntityManager, mode: 'empty' | 'missing') {
  await manager.transaction(async transaction => {
    if (mode === 'empty') {
      const rows = await transaction.query('SELECT 1 FROM "configurations" LIMIT 1');
      if (rows.length) return;
    }

    for (const [name, config] of Object.entries({ ...site, ...tables })) {
      await transaction.query(
        'INSERT INTO "configurations" ("id", "name", "folderKey", "config") VALUES ($1, $2, $3, $4::jsonb) ON CONFLICT ("name") DO NOTHING',
        [randomUUID(), name, name in site ? 'Сайт' : 'Таблицы и формы', JSON.stringify(config)],
      );
    }
  });
}
