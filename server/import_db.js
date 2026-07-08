// server/import_db.js
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
// Cargar variables de entorno del archivo server/.env
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function importDb() {
  console.log('⏳ Conectando a la base de datos...');
  
  let connectionConfig;
  
  // Si el usuario provee el enlace de conexión pública completo, lo usamos directamente
  if (process.env.MYSQL_PUBLIC_URL) {
    let url = process.env.MYSQL_PUBLIC_URL;
    // Agregamos multipleStatements a la URL de conexión
    if (!url.includes('multipleStatements=true')) {
      url += (url.includes('?') ? '&' : '?') + 'multipleStatements=true';
    }
    connectionConfig = url;
    console.log('🔌 Conectando usando MYSQL_PUBLIC_URL...');
  } else {
    // Si no, usamos las variables individuales
    if (!process.env.DB_HOST) {
      throw new Error('No se encontraron las variables de entorno en el archivo .env. Configura MYSQL_PUBLIC_URL o las variables DB_HOST, DB_USER, etc.');
    }
    connectionConfig = {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: parseInt(process.env.DB_PORT || '3306', 10),
      multipleStatements: true
    };
    if (process.env.DB_SSL === 'true') {
      connectionConfig.ssl = { rejectUnauthorized: false };
    }
    console.log(`🔌 Conectando usando variables individuales (DB_HOST: ${process.env.DB_HOST}, SSL: ${process.env.DB_SSL === 'true'})...`);
  }

  const connection = await mysql.createConnection(connectionConfig);

  console.log('✅ Conexión establecida con éxito.');
  
  // El archivo sql está en la raíz del proyecto (una carpeta arriba de /server)
  const sqlPath = path.join(__dirname, '..', 'don_filete_db.sql');
  
  if (!fs.existsSync(sqlPath)) {
    throw new Error(`No se encontró el archivo SQL en la ruta: ${sqlPath}`);
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');
  
  try {
    console.log('⏳ Desactivando validación temporal de claves primarias (Aiven)...');
    await connection.query('SET SESSION sql_require_primary_key = 0;');
  } catch (err) {
    console.log('⚠️ No se pudo desactivar sql_require_primary_key, continuando...', err.message);
  }
  
  console.log('⏳ Ejecutando la importación de datos (esto tomará unos segundos)...');
  await connection.query(sql);
  
  console.log('🎉 ¡Base de datos importada exitosamente!');
  await connection.end();
}

importDb().catch(err => {
  console.error('❌ Error durante la importación:', err);
});
