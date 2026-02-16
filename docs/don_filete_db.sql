-- 1. Crear Base de Datos
CREATE DATABASE IF NOT EXISTS don_filete_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE don_filete_db;

-- 2. Tabla Usuarios (Clientes y Admin)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NULL, -- Null si entra con Google
    phone VARCHAR(20) NULL,
    identification_id VARCHAR(20) NULL, -- Cédula
    role ENUM('OWNER', 'ADMIN', 'EMPLOYEE', 'CUSTOMER') DEFAULT 'CUSTOMER',
    google_id VARCHAR(100) NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla Categorías
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    slug VARCHAR(50) NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. Tabla Productos (Inventario Semántico)
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL, -- Precio base
    unit_type ENUM('KG', 'UNIT') NOT NULL DEFAULT 'KG',
    stock_status ENUM('AVAILABLE', 'LOW_STOCK', 'OUT_OF_STOCK') DEFAULT 'AVAILABLE',
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);

-- 5. Tabla Pedidos (Cabecera)
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL, -- Nullable para Invitados
    order_code VARCHAR(20) UNIQUE, -- Ej: ORD-001
    status ENUM('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_method ENUM('DELIVERY', 'PICKUP') NOT NULL,
    
    -- Datos del Receptor (Lógica de Terceros)
    receiver_name VARCHAR(100) NOT NULL,
    receiver_ci VARCHAR(20) NOT NULL,
    receiver_phone VARCHAR(20) NOT NULL,
    delivery_address TEXT NULL,
    
    pdf_url VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Tabla Detalle de Pedido (Items)
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity DECIMAL(10,3) NOT NULL, -- Soporta 1.500 Kg
    unit_price_snapshot DECIMAL(10,2) NOT NULL, -- Precio congelado
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- 7. Datos Semilla (Para que no esté vacía al empezar)
INSERT INTO categories (name, slug, display_order) VALUES 
('Res', 'res', 1),
('Cerdo', 'cerdo', 2),
('Pollo', 'pollo', 3);

INSERT INTO products (category_id, name, price, unit_type, stock_status) VALUES
(1, 'Lomito de Res', 8.50, 'KG', 'AVAILABLE'),
(1, 'Carne Molida Premium', 5.00, 'KG', 'AVAILABLE'),
(3, 'Pollo Entero', 2.90, 'KG', 'LOW_STOCK');