import pool from "#config/database.js";
import bcrypt from "bcrypt";

const findUserByEmail = async (email) => {
    const [rows] = await pool.query(
        `SELECT email FROM users WHERE email = ? LIMIT 1`,
        [email],
    );
    return rows[0] || null;
};

const findUserByEmailAndPassword = async (email, password) => {
    const [rows] = await pool.query(
        "SELECT id,email, password  FROM users WHERE email = ?",
        [email],
    );
    if (rows.length === 0) return [];
    const isMatch = await bcrypt.compare(password, rows[0].password);
    return isMatch ? rows[0] : [];
};

const registerUser = async (email, password) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [rows] = await pool.query(
        `INSERT INTO users (email, password) VALUES (?, ?)`,
        [email, hashedPassword],
    );
    return rows;
};

const findUserById = async (id) => {
    const [rows] = await pool.query(`SELECT id FROM users WHERE id = ?`, [id]);
    return rows[0] || null;
};

const updateRefreshToken = async (id, token, ttl) => {
    const [rows] = await pool.query(
        `update users set refresh_token = ?, refresh_expires_at = ? where id = ?`,
        [token, ttl, id],
    );
    return rows.affectedRows;
};

const getRefreshToken = async (refreshToken) => {
    const [rows] = await pool.query(
        `select * from users where refresh_token = ? and refresh_expires_at >= now()`,
        [refreshToken],
    );
    return rows[0] ?? null;
};

const findUserByRefreshToken = async (refreshToken) => {
    const [rows] = await pool.query(
        `select * from users where refresh_token = ?`,
        [refreshToken],
    );
    return rows[0] ?? null;
};

export default {
    findUserByEmailAndPassword,
    findUserByEmail,
    registerUser,
    findUserById,
    updateRefreshToken,
    getRefreshToken,
    findUserByRefreshToken,
};
