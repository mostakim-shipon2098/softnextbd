const { Schema, model } = require('mongoose'); const OID = Schema.Types.ObjectId;
const User = model('User', new Schema({ name: String, email: { type: String, unique: true, lowercase: true, trim: true }, pw: String, role: { type: String, enum: ['ceo', 'editor', 'sales'] }, active: { type: Boolean, default: true } }));
const Account = model('Account', new Schema({ name: { type: String, unique: true }, opening: { type: Number, default: 0 } }));
const Category = model('Category', new Schema({ name: { type: String, unique: true } }));
const Tx = model('Tx', new Schema({
  kind: { type: String, enum: ['income', 'expense'], required: true },
  date: { type: String, match: /^\d{4}-\d{2}-\d{2}$/, required: true, index: true },
  account: { type: OID, ref: 'Account', required: true }, category: { type: String, required: true, maxlength: 80 },
  party: { type: String, maxlength: 120 }, project: { type: String, maxlength: 120 },
  amount: { type: Number, required: true, min: 1, validate: Number.isInteger }, // paisa (integer) for exact money
  status: { type: String, enum: ['paid', 'pending'], default: 'paid' }, paidBy: { type: String, maxlength: 80 },
  description: { type: String, maxlength: 500 }, receipt: String, user: { type: OID, ref: 'User' } }, { timestamps: true }));
const Transfer = model('Transfer', new Schema({ date: { type: String, required: true }, from: { type: OID, ref: 'Account' }, to: { type: OID, ref: 'Account' }, amount: { type: Number, min: 1, validate: Number.isInteger }, note: String, user: OID }, { timestamps: true }));
const Receipt = model('Receipt', new Schema({ name: String, mime: String, data: Buffer }, { timestamps: true }));
const Log = model('Log', new Schema({ user: OID, act: String, detail: String }, { timestamps: true }));
module.exports = { User, Account, Category, Tx, Transfer, Log, Receipt };
