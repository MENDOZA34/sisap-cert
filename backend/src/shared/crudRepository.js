import { pool } from '../config/db.js';

const normalizeValue = (value) => (value === '' || value === undefined ? null : value);

export function createRepository(definition) {
  const allowedFields = definition.fields.map((field) => field.name);

  return {
    async list(filters = {}) {
      const where = [];
      const params = {};

      for (const filter of definition.filters || []) {
        if (filters[filter.name] !== undefined && filters[filter.name] !== '') {
          const param = filter.name;
          where.push(`${filter.column || `${definition.alias}.${filter.name}`} = :${param}`);
          params[param] = filters[filter.name];
        }
      }

      if (definition.dateFilter && filters.desde) {
        where.push(`${definition.dateFilter} >= :desde`);
        params.desde = filters.desde;
      }

      if (definition.dateFilter && filters.hasta) {
        where.push(`${definition.dateFilter} <= :hasta`);
        params.hasta = filters.hasta;
      }

      const sql = [
        `SELECT ${definition.select}`,
        `FROM ${definition.table} ${definition.alias}`,
        definition.joins || '',
        where.length ? `WHERE ${where.join(' AND ')}` : '',
        `ORDER BY ${definition.orderBy || `${definition.alias}.id DESC`}`
      ].filter(Boolean).join(' ');

      const [rows] = await pool.execute(sql, params);
      return rows;
    },

    async findById(id) {
      const [rows] = await pool.execute(
        [
          `SELECT ${definition.select}`,
          `FROM ${definition.table} ${definition.alias}`,
          definition.joins || '',
          `WHERE ${definition.alias}.id = :id`
        ].filter(Boolean).join(' '),
        { id }
      );
      return rows[0] || null;
    },

    async create(payload) {
      const data = {};
      for (const field of allowedFields) {
        if (payload[field] !== undefined) {
          data[field] = normalizeValue(payload[field]);
        }
      }

      const keys = Object.keys(data);
      const columns = keys.join(', ');
      const values = keys.map((key) => `:${key}`).join(', ');
      const [result] = await pool.execute(
        `INSERT INTO ${definition.table} (${columns}) VALUES (${values})`,
        data
      );
      return this.findById(result.insertId);
    },

    async update(id, payload) {
      const data = { id };
      const assignments = [];

      for (const field of allowedFields) {
        if (payload[field] !== undefined) {
          data[field] = normalizeValue(payload[field]);
          assignments.push(`${field} = :${field}`);
        }
      }

      if (!assignments.length) {
        return this.findById(id);
      }

      await pool.execute(
        `UPDATE ${definition.table} SET ${assignments.join(', ')} WHERE id = :id`,
        data
      );
      return this.findById(id);
    },

    async remove(id) {
      const [result] = await pool.execute(`DELETE FROM ${definition.table} WHERE id = :id`, { id });
      return result.affectedRows > 0;
    }
  };
}
