-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 19-02-2026 a las 03:08:13
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `don_filete_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `icon` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `display_order`, `is_active`, `icon`) VALUES
(1, 'Res', 'res', 1, 1, 'GiCow'),
(2, 'Combos', 'combos', 2, 1, 'GiMeat'),
(3, 'Pollo', 'pollo', 3, 1, 'GiChickenOven'),
(4, 'Charcuteria', 'charcuteria', 99, 1, 'FaCheese'),
(5, 'Carbon', 'carbon', 99, 0, NULL),
(6, 'Quesos', 'quesos', 99, 0, 'FaCheese'),
(7, 'Cerdo', 'cerdo', 99, 1, 'GiPig');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `orders`
--

CREATE TABLE `orders` (
  `id` bigint(20) NOT NULL,
  `user_id` bigint(20) DEFAULT NULL,
  `order_code` varchar(20) DEFAULT NULL,
  `status` enum('PENDING','CONFIRMED','COMPLETED','CANCELLED') DEFAULT 'PENDING',
  `total_amount` decimal(10,2) NOT NULL,
  `delivery_method` enum('DELIVERY','PICKUP') NOT NULL,
  `receiver_name` varchar(100) NOT NULL,
  `receiver_ci` varchar(20) NOT NULL,
  `receiver_phone` varchar(20) NOT NULL,
  `delivery_address` text DEFAULT NULL,
  `pdf_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `order_items`
--

CREATE TABLE `order_items` (
  `id` bigint(20) NOT NULL,
  `order_id` bigint(20) NOT NULL,
  `product_id` bigint(20) NOT NULL,
  `quantity` decimal(10,3) NOT NULL,
  `unit_price_snapshot` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `products`
--

CREATE TABLE `products` (
  `id` bigint(20) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `unit_type` enum('KG','UNIT') NOT NULL DEFAULT 'KG',
  `stock_status` enum('AVAILABLE','LOW_STOCK','OUT_OF_STOCK') DEFAULT 'AVAILABLE',
  `image_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `is_featured` tinyint(1) DEFAULT 0,
  `compare_price` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `store_config`
--

CREATE TABLE `store_config` (
  `id` int(11) NOT NULL DEFAULT 1,
  `is_open` tinyint(1) DEFAULT 1,
  `hero_title` varchar(255) DEFAULT 'La Mejor Carne de Cabimas',
  `hero_subtitle` varchar(255) DEFAULT 'Cortes premium directo a tu parrilla',
  `hero_image_url` varchar(255) DEFAULT NULL,
  `whatsapp_number` varchar(20) DEFAULT '584121673807',
  `hero_description` text DEFAULT NULL,
  `hero_badge` varchar(255) DEFAULT NULL,
  `promo_title` varchar(255) DEFAULT '¿Buscas Combos Parrilleros?',
  `promo_subtitle` varchar(255) DEFAULT 'Tenemos los mejores paquetes para tu fin de semana.',
  `promo_image_url` text DEFAULT NULL,
  `promo_category_id` int(11) DEFAULT 2,
  `logo_url` text DEFAULT NULL,
  `address` text DEFAULT 'Cabimas, Zulia',
  `instagram_url` varchar(255) DEFAULT NULL,
  `facebook_url` varchar(255) DEFAULT NULL,
  `hero_title_color` varchar(20) DEFAULT '#FFFFFF',
  `hero_title_size` varchar(20) DEFAULT '5xl',
  `hero_subtitle_color` varchar(20) DEFAULT '#E5E7EB',
  `hero_subtitle_size` varchar(20) DEFAULT 'xl',
  `store_phone` varchar(50) DEFAULT NULL,
  `store_email` varchar(100) DEFAULT NULL,
  `social_tiktok` varchar(255) DEFAULT NULL,
  `hero_badge_size` varchar(50) DEFAULT 'sm',
  `hero_badge_color` varchar(50) DEFAULT '#ff7043',
  `promo_title_size` varchar(50) DEFAULT '3xl',
  `promo_title_color` varchar(50) DEFAULT '#FFFFFF',
  `promo_subtitle_size` varchar(50) DEFAULT 'lg',
  `promo_subtitle_color` varchar(50) DEFAULT '#e5e7eb'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `store_config`
--

INSERT INTO `store_config` (`id`, `is_open`, `hero_title`, `hero_subtitle`, `hero_image_url`, `whatsapp_number`, `hero_description`, `hero_badge`, `promo_title`, `promo_subtitle`, `promo_image_url`, `promo_category_id`, `logo_url`, `address`, `instagram_url`, `facebook_url`, `hero_title_color`, `hero_title_size`, `hero_subtitle_color`, `hero_subtitle_size`, `store_phone`, `store_email`, `social_tiktok`, `hero_badge_size`, `hero_badge_color`, `promo_title_size`, `promo_title_color`, `promo_subtitle_size`, `promo_subtitle_color`) VALUES
(1, 1, 'La Mejor Carne de Cabimas', '', 'http://localhost:3001/uploads/hero_1771342810513.jpg', '584244444444', ' ', 'CARNE DE CALIDAD', '¿Buscas Combos Parrilleros?', 'Tenemos los mejores paquetes para tu fin de semana.', 'http://localhost:3001/uploads/hero_1771350390619.jpg', 2, 'http://localhost:3001/uploads/config_1771353266559.png', 'ddddd', '', '', '#ffffff', '5xl', '#E5E7EB', 'xl', '', 'correo@correo.com', '', 'sm', '#ff7043', '3xl', '#FFFFFF', 'lg', '#ffffff');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` bigint(20) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `identification_id` varchar(20) DEFAULT NULL,
  `role` enum('OWNER','ADMIN','EMPLOYEE','CUSTOMER') DEFAULT 'CUSTOMER',
  `google_id` varchar(100) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `address` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `phone`, `identification_id`, `role`, `google_id`, `is_active`, `created_at`, `address`) VALUES
(2, 'Admin', 'admin@admin.com', '$2b$10$otbQZTHOWtSiZYgrwDUJwO2ahLUoInfj.T9SvDHMvUHBigbmjRCZu', NULL, NULL, 'OWNER', NULL, 1, '2026-02-16 15:33:14', NULL),
(3, 'Jesus Paz', 'jesus@jesus.com', '$2b$10$1dDMuGD5W2z1YgKLPIwnXOE573eZzmEljY7tBTSau.KMo6eFC59Ti', '04246120867', '30086286', 'CUSTOMER', NULL, 1, '2026-02-16 18:48:51', 'Calle Principal Tierranegra Casa #106'),
(4, 'Test Admin', 'testadmin_1771385383999@example.com', '$2b$10$Jv2SjqLXkvYpO8w5B9uKyuRK6PzFqId47QqoLdDwBq2z.fdRko6rW', NULL, NULL, 'ADMIN', NULL, 1, '2026-02-18 03:29:44', NULL);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_code` (`order_code`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indices de la tabla `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indices de la tabla `store_config`
--
ALTER TABLE `store_config`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `google_id` (`google_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=223;

--
-- AUTO_INCREMENT de la tabla `orders`
--
ALTER TABLE `orders`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `products`
--
ALTER TABLE `products`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

--
-- Filtros para la tabla `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
