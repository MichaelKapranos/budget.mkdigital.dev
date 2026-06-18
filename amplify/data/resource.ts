import { type ClientSchema, a, defineData } from "@aws-amplify/backend";

const schema = a.schema({
  Category: a
    .model({
      name: a.string().required(),
      color: a.string().required(),
      icon: a.string(),
      budgets: a.hasMany("Budget", "categoryId"),
      transactions: a.hasMany("Transaction", "categoryId"),
    })
    .authorization((allow) => [allow.owner()]),

  Budget: a
    .model({
      name: a.string().required(),
      amount: a.float().required(),
      period: a.enum(["MONTHLY", "WEEKLY", "YEARLY"]),
      categoryId: a.id(),
      category: a.belongsTo("Category", "categoryId"),
      transactions: a.hasMany("Transaction", "budgetId"),
    })
    .authorization((allow) => [allow.owner()]),

  Transaction: a
    .model({
      description: a.string().required(),
      amount: a.float().required(),
      date: a.date().required(),
      type: a.enum(["INCOME", "EXPENSE"]),
      categoryId: a.id(),
      category: a.belongsTo("Category", "categoryId"),
      budgetId: a.id(),
      budget: a.belongsTo("Budget", "budgetId"),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});
