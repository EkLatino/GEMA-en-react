import dotenv from 'dotenv';//la librería lee un archivo .env y carga sus variables en process.env. 
//Evitando escribir datos sensibles (como contraseñas) directamente en el código.
import pg from 'pg'; //el cliente oficial de PostgreSQL para Node.js

dotenv.config();

const { Pool } = pg;


//Crear el pool de conexiones:

const pool = new Pool({
  connectionString: process.env.URL_DATABASE,//la URL completa de conexión (usuario, contraseña, host, puerto y nombre de la base de datos), tomada de variable de entorno.
  ssl: { rejectUnauthorized: false },//activa la conexión cifrada (SSL), pero no valida el certificado del servidor.
});

export default pool; //Permite importar el pool desde otros archivos:


//Pool mantiene varias conexiones abiertas a la base de datos y las reutiliza.