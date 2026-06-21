// server/import_db.js
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
// Cargar variables de entorno del archivo server/.env
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function importDb() {
  console.log('⏳ Conectando a la base de datos configurada en tu archivo .env...');
  
  if (!process.env.DB_HOST) {
    throw new Error('No se encontraron las variables de entorno en el archivo .env. Asegúrate de configurar DB_HOST, DB_USER, DB_PASSWORD, y DB_NAME.');
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT || '3306', 10),
    multipleStatements: true // Permite ejecutar todo el archivo .sql completo de golpe
  });

  console.log('✅ Conexión establecida con éxito.');
  
  // El archivo sql está en la raíz del proyecto (una carpeta arriba de /server)
  const sqlPath = path.join(__dirname, '..', 'don_filete_db.sql');
  
  if (!fs.existsSync(sqlPath)) {
    throw new Error(`No se encontró el archivo SQL en la ruta: ${sqlPath}`);
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');
  
  console.log('⏳ Ejecutando la importación de datos (esto tomará unos segundos)...');
  await connection.query(sql);
  
  console.log('🎉 ¡Base de datos importada exitosamente en Railway!');
  await connection.end();
}

importDb().catch(err => {
  console.error('❌ Error durante la importación:', err);
});
