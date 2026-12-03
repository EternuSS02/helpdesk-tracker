const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
const now = () => new Date().toISOString();
const daysAgo = (d) => new Date(Date.now() - d * 864e5).toISOString();

let nextId = 4;
let nextCommentId = 3;

const db = [
  {
    id: 1,
    title: "Printer on 2nd floor not scanning to email",
    description: "Scan button shows an SMTP error.",
    category: "Printer",
    priority: "High",
    status: "InProgress",
    requestedBy: "Anna",
    createdAt: daysAgo(2),
    closedAt: null,
    comments: [
      {
        id: 1,
        author: "Kacper",
        body: "Checking the SMTP settings on the device.",
        createdAt: daysAgo(1),
      },
    ],
    history: [
      {
        from: "New",
        to: "InProgress",
        changedBy: "Kacper",
        changedAt: daysAgo(1),
      },
    ],
  },
  {
    id: 2,
    title: "New laptop setup for accounting",
    description:
      "Install Office and the accounting software, move files from the old PC.",
    category: "Hardware",
    priority: "Normal",
    status: "New",
    requestedBy: "Marek",
    createdAt: daysAgo(1),
    closedAt: null,
    comments: [],
    history: [],
  },
  {
    id: 3,
    title: "Notice missing on the website",
    description: "The heating notice from Monday is not on the homepage.",
    category: "Website",
    priority: "Low",
    status: "Resolved",
    requestedBy: "Ewa",
    createdAt: daysAgo(5),
    closedAt: daysAgo(4),
    comments: [
      {
        id: 2,
        author: "Kacper",
        body: "Article was unpublished, published it again.",
        createdAt: daysAgo(4),
      },
    ],
    history: [
      {
        from: "New",
        to: "InProgress",
        changedBy: "Kacper",
        changedAt: daysAgo(5),
      },
      {
        from: "InProgress",
        to: "Resolved",
        changedBy: "Kacper",
        changedAt: daysAgo(4),
      },
    ],
  },
];

const fail = (status, message) => {
  throw new Error(`${status} ${message}`);
};
const find = (id) =>
  db.find((r) => r.id === Number(id)) ?? fail(404, "Not found");
const toSummary = (r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  priority: r.priority,
  status: r.status,
  requestedBy: r.requestedBy,
  createdAt: r.createdAt,
  closedAt: r.closedAt,
});

export const mockApi = {
  async list(status) {
    await delay();
    return db
      .filter((r) => !status || r.status === status)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toSummary);
  },

  async get(id) {
    await delay();
    return structuredClone(find(id));
  },

  async create(data) {
    await delay();
    if (!data.title?.trim() || !data.requestedBy?.trim())
      fail(400, "Title and requested by are required");
    const r = {
      id: nextId++,
      description: "",
      priority: "Normal",
      ...data,
      status: "New",
      createdAt: now(),
      closedAt: null,
      comments: [],
      history: [],
    };
    db.push(r);
    return toSummary(r);
  },

  async stats() {
    await delay();
    const closed = db.filter((r) => r.closedAt);
    const weekAgo = Date.now() - 7 * 864e5;
    const countBy = (key) =>
      db.reduce((acc, r) => ({ ...acc, [r[key]]: (acc[r[key]] ?? 0) + 1 }), {});

    return {
      total: db.length,
      open: db.filter((r) => !["Resolved", "Closed"].includes(r.status)).length,
      closedLast7Days: closed.filter((r) => new Date(r.closedAt) >= weekAgo)
        .length,
      averageHoursToClose: closed.length
        ? closed.reduce(
            (sum, r) =>
              sum + (new Date(r.closedAt) - new Date(r.createdAt)) / 36e5,
            0,
          ) / closed.length
        : null,
      byStatus: countBy("status"),
      byCategory: countBy("category"),
    };
  },

  async changeStatus(id, status, changedBy) {
    await delay();
    const r = find(id);
    if (r.status === status) fail(400, "Request already has this status.");
    r.history.push({ from: r.status, to: status, changedBy, changedAt: now() });
    r.status = status;
    r.closedAt = ["Resolved", "Closed"].includes(status)
      ? (r.closedAt ?? now())
      : null;
    return null;
  },

  async addComment(id, author, body) {
    await delay();
    const r = find(id);
    const comment = { id: nextCommentId++, author, body, createdAt: now() };
    r.comments.push(comment);
    return comment;
  },
};
