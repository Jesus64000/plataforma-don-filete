-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 21-06-2026 a las 15:40:38
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `order_items`, `orders`, `products`, `categories`, `store_config`, `users`;
SET FOREIGN_KEY_CHECKS = 1;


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
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `exchange_rate` decimal(10,4) DEFAULT 1.0000,
  `total_ves` decimal(10,2) DEFAULT 0.00,
  `assigned_to` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `order_code`, `status`, `total_amount`, `delivery_method`, `receiver_name`, `receiver_ci`, `receiver_phone`, `delivery_address`, `pdf_url`, `created_at`, `exchange_rate`, `total_ves`) VALUES
(1, 3, 'ORD-058227', 'COMPLETED', 16.40, 'PICKUP', 'Jesus Paz', '30086286', '0424659871', 'Retiro en Tienda', NULL, '2026-02-16 19:10:58', 1.0000, 0.00),
(2, 2, 'ORD-448728', 'COMPLETED', 12.90, 'PICKUP', 'Jesus Admin', '30086286', '0424565465', 'Retiro en Tienda', NULL, '2026-02-16 21:47:29', 1.0000, 0.00),
(3, 3, 'ORD-628790', 'COMPLETED', 7.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-16 21:50:28', 1.0000, 0.00),
(4, 3, 'ORD-724680', 'COMPLETED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-16 21:52:04', 1.0000, 0.00),
(5, 3, 'ORD-849578', 'COMPLETED', 2.90, 'PICKUP', 'Maria Perez', '30086286', '04241548798', 'Retiro en Tienda', NULL, '2026-02-17 15:40:49', 1.0000, 0.00),
(6, 3, 'ORD-854946', 'COMPLETED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 15:40:54', 1.0000, 0.00),
(7, 3, 'ORD-863074', 'COMPLETED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 15:41:03', 1.0000, 0.00),
(8, 3, 'ORD-868619', 'COMPLETED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 15:41:08', 1.0000, 0.00),
(9, 3, 'ORD-915818', 'COMPLETED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 15:41:55', 1.0000, 0.00),
(10, 3, 'ORD-928955', 'COMPLETED', 2.90, 'DELIVERY', 'Jesus Paz', '30086286', '04246120867', 'Calle Principal Tierranegra Casa #106', NULL, '2026-02-17 15:42:08', 1.0000, 0.00),
(11, 3, 'ORD-140984', 'COMPLETED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 15:45:41', 1.0000, 0.00),
(12, 3, 'ORD-221583', 'CANCELLED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 15:47:01', 1.0000, 0.00),
(13, 3, 'ORD-351941', 'COMPLETED', 2.90, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 15:49:11', 1.0000, 0.00),
(14, 3, 'ORD-372767', 'COMPLETED', 8.00, 'DELIVERY', 'Jesus Paz', '30086286', '04246120867', 'Calle Principal Tierranegra Casa #106', NULL, '2026-02-17 15:49:32', 1.0000, 0.00),
(15, 3, 'ORD-494770', 'COMPLETED', 5.00, 'DELIVERY', 'Jesus Paz', '30086286', '04246120867', 'Calle Principal Tierranegra Casa #106', NULL, '2026-02-17 15:51:34', 300.0000, 0.00),
(16, 3, 'ORD-173655', 'COMPLETED', 2.90, 'DELIVERY', 'Juan Palencia', '30086286', '04124546879', 'Avenida intercomunal frente a Inter\n', NULL, '2026-02-17 16:02:53', 1.0000, 0.00),
(17, 3, 'ORD-143586', 'CANCELLED', 7.90, 'PICKUP', 'Jose Perez', '30086286', '04297866457', 'Retiro en Tienda', NULL, '2026-02-17 17:09:03', 1.0000, 0.00),
(18, 3, 'ORD-453777', 'COMPLETED', 8.00, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-17 18:54:13', 1.0000, 0.00),
(19, 3, 'ORD-142526', 'CANCELLED', 2.90, 'DELIVERY', 'Jesus Paz', '30086286', '04246120867', 'Calle Principal Tierranegra Casa #106', NULL, '2026-02-18 03:09:02', 1.0000, 0.00),
(20, 3, 'ORD-042007', 'CANCELLED', 20.00, 'PICKUP', 'Jesus Paz', '30086286', '04246120867', 'Retiro en Tienda', NULL, '2026-02-18 03:24:02', 1.0000, 0.00),
(26, 6, 'ORD-330921', 'CANCELLED', 2.90, 'PICKUP', 'juan', '30086254', '04245465464', 'Retiro en Tienda', NULL, '2026-02-28 15:08:50', 419.9873, 1217.96),
(27, 2, 'ORD-534066', 'COMPLETED', 4.35, 'PICKUP', 'Admin', '20321321', '04564564', 'Retiro en Tienda', NULL, '2026-02-28 15:28:54', 419.9873, 1826.94),
(28, 2, 'ORD-655359', 'CANCELLED', 9.35, 'PICKUP', 'Admin', '323', '231', 'Retiro en Tienda', NULL, '2026-04-04 17:10:55', 473.9176, 4431.13),
(29, 7, 'ORD-766983', 'COMPLETED', 10.00, 'PICKUP', 'Jesus', '123', '018', 'Retiro en Tienda', NULL, '2026-04-04 19:42:45', 473.9176, 4739.18),
(30, 2, 'ORD-877936', 'PENDING', 10.00, 'PICKUP', 'Admin', 'U', 'U', 'Retiro en Tienda', NULL, '2026-04-14 13:21:15', 477.6259, 4776.26),
(31, 2, 'ORD-217125', 'PENDING', 10.00, 'PICKUP', 'Admin', '876', 'Uqqyyq', 'Retiro en Tienda', NULL, '2026-04-14 13:43:35', 477.6259, 4776.26),
(32, 2, 'ORD-245385', 'PENDING', 10.00, 'PICKUP', 'Admin', '122', '1221', 'Retiro en Tienda', NULL, '2026-04-14 13:44:04', 477.6259, 4776.26),
(33, 2, 'ORD-384541', 'PENDING', 10.00, 'PICKUP', 'Admin', 'WW 121', '7161', 'Retiro en Tienda', NULL, '2026-04-14 13:46:23', 477.6259, 4776.26),
(34, 2, 'ORD-581409', 'PENDING', 10.00, 'PICKUP', 'Admin', '86', '97', 'Retiro en Tienda', NULL, '2026-04-14 13:49:40', 477.6259, 4776.26),
(35, 2, 'ORD-633761', 'PENDING', 10.00, 'PICKUP', 'Admin', 'Hh', 'Bh', 'Retiro en Tienda', NULL, '2026-04-14 13:50:32', 477.6259, 4776.26),
(36, 2, 'ORD-164435', 'PENDING', 15.00, 'PICKUP', 'Admin', '122', '018', 'Retiro en Tienda', NULL, '2026-04-14 13:59:23', 477.6259, 7164.39),
(37, 2, 'ORD-472621', 'PENDING', 15.00, 'PICKUP', 'Admin', '7', '1221', 'Retiro en Tienda', NULL, '2026-04-14 14:04:31', 477.6259, 7164.39),
(38, 2, 'ORD-238491', 'PENDING', 15.00, 'PICKUP', 'Admin', '76', '86', 'Retiro en Tienda', NULL, '2026-04-14 14:17:16', 477.6259, 7164.39),
(39, 2, 'ORD-979188', 'PENDING', 15.00, 'PICKUP', 'Admin', '876', '1221', 'Retiro en Tienda', NULL, '2026-04-14 14:29:37', 477.6259, 7164.39),
(40, 2, 'ORD-080463', 'PENDING', 5.00, 'PICKUP', 'Admin', '123', '018', 'Retiro en Tienda', NULL, '2026-04-14 14:31:18', 477.6259, 2388.13),
(41, 2, 'ORD-284505', 'PENDING', 20.00, 'PICKUP', 'Admin', '876', '1221', 'Retiro en Tienda', NULL, '2026-04-14 14:34:42', 477.6259, 9552.52),
(42, 8, 'ORD-195913', 'PENDING', 35.00, 'PICKUP', 'cleinte', '3221544', '3212154', 'Retiro en Tienda', NULL, '2026-04-14 15:39:55', 477.6259, 16716.91);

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

--
-- Volcado de datos para la tabla `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `unit_price_snapshot`, `subtotal`) VALUES
(1, 1, 1, 1.000, 8.50, 8.50),
(2, 1, 3, 1.000, 2.90, 2.90),
(3, 1, 2, 1.000, 5.00, 5.00),
(4, 2, 3, 1.000, 2.90, 2.90),
(5, 2, 2, 2.000, 5.00, 10.00),
(6, 3, 3, 1.000, 2.90, 2.90),
(7, 3, 2, 1.000, 5.00, 5.00),
(8, 4, 3, 1.000, 2.90, 2.90),
(9, 5, 3, 1.000, 2.90, 2.90),
(10, 6, 3, 1.000, 2.90, 2.90),
(11, 7, 3, 1.000, 2.90, 2.90),
(12, 8, 3, 1.000, 2.90, 2.90),
(13, 9, 3, 1.000, 2.90, 2.90),
(14, 10, 3, 1.000, 2.90, 2.90),
(15, 11, 3, 1.000, 2.90, 2.90),
(16, 12, 3, 1.000, 2.90, 2.90),
(17, 13, 3, 1.000, 2.90, 2.90),
(18, 14, 5, 1.000, 8.00, 8.00),
(19, 15, 2, 1.000, 5.00, 5.00),
(20, 16, 3, 1.000, 2.90, 2.90),
(21, 17, 3, 1.000, 2.90, 2.90),
(22, 17, 2, 1.000, 5.00, 5.00),
(23, 18, 5, 1.000, 8.00, 8.00),
(24, 19, 3, 1.000, 2.90, 2.90),
(25, 20, 6, 1.000, 20.00, 20.00),
(38, 26, 3, 1.000, 2.90, 2.90),
(39, 27, 3, 1.500, 2.90, 4.35),
(40, 28, 3, 1.500, 2.90, 4.35),
(41, 28, 7, 1.000, 5.00, 5.00),
(42, 29, 7, 2.000, 5.00, 10.00),
(43, 30, 7, 2.000, 5.00, 10.00),
(44, 31, 7, 2.000, 5.00, 10.00),
(45, 32, 7, 2.000, 5.00, 10.00),
(46, 33, 7, 2.000, 5.00, 10.00),
(47, 34, 7, 2.000, 5.00, 10.00),
(48, 35, 7, 2.000, 5.00, 10.00),
(49, 36, 7, 3.000, 5.00, 15.00),
(50, 37, 7, 3.000, 5.00, 15.00),
(51, 38, 7, 3.000, 5.00, 15.00),
(52, 39, 7, 3.000, 5.00, 15.00),
(53, 40, 7, 1.000, 5.00, 5.00),
(54, 41, 6, 1.000, 20.00, 20.00),
(55, 42, 7, 1.000, 5.00, 5.00),
(56, 42, 6, 1.500, 20.00, 30.00);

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
  `unit_type` enum('KG','UNIT','BULTO') NOT NULL DEFAULT 'KG',
  `stock_status` enum('AVAILABLE','LOW_STOCK','OUT_OF_STOCK') DEFAULT 'AVAILABLE',
  `image_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `is_featured` tinyint(1) DEFAULT 0,
  `compare_price` decimal(10,2) DEFAULT NULL,
  `is_deleted` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `products`
--

INSERT INTO `products` (`id`, `category_id`, `name`, `description`, `price`, `unit_type`, `stock_status`, `image_url`, `is_active`, `is_featured`, `compare_price`, `is_deleted`) VALUES
(1, 1, 'Lomito de Res', NULL, 8.50, 'KG', 'AVAILABLE', NULL, 1, 0, NULL, 0),
(2, 1, 'Carne Molida Premium', NULL, 5.00, 'KG', 'AVAILABLE', NULL, 1, 0, NULL, 0),
(3, 3, 'Pollo Entero', 'null', 2.90, 'KG', 'AVAILABLE', 'http://localhost:3001/uploads/1771260043813.jpg', 1, 0, NULL, 0),
(5, 3, 'Pollo Picado', '', 8.00, 'KG', 'AVAILABLE', NULL, 1, 0, NULL, 0),
(6, 2, 'Combo parrillero', 'Combo\r\nproducto 1\r\nproducto 2\r\nproducto 3', 20.00, 'UNIT', 'AVAILABLE', 'http://localhost:3001/uploads/1771350307170.jpg', 1, 1, NULL, 0),
(7, 4, 'Chorizo de Ajo Artesanal', '', 5.00, 'UNIT', 'AVAILABLE', '/uploads/1775330792881.jpg', 1, 0, NULL, 0);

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
  `address` varchar(500) DEFAULT 'Cabimas, Zulia',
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
  `promo_subtitle_color` varchar(50) DEFAULT '#e5e7eb',
  `bcv_rate` decimal(10,4) DEFAULT 36.0000,
  `bcv_last_update` datetime DEFAULT current_timestamp(),
  `tiktok_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `store_config`
--

INSERT INTO `store_config` (`id`, `is_open`, `hero_title`, `hero_subtitle`, `hero_image_url`, `whatsapp_number`, `hero_description`, `hero_badge`, `promo_title`, `promo_subtitle`, `promo_image_url`, `promo_category_id`, `logo_url`, `address`, `instagram_url`, `facebook_url`, `hero_title_color`, `hero_title_size`, `hero_subtitle_color`, `hero_subtitle_size`, `store_phone`, `store_email`, `social_tiktok`, `hero_badge_size`, `hero_badge_color`, `promo_title_size`, `promo_title_color`, `promo_subtitle_size`, `promo_subtitle_color`, `bcv_rate`, `bcv_last_update`, `tiktok_url`) VALUES
(1, 1, 'La Mejor Carne de Cabimas', 'Cortes premium directo a tu parrilla', 'http://localhost:3001/uploads/config_1773428472045.jpg', '584121673807', ' ', 'CARNE DE CALIDAD', '¿Buscas Combos Parrilleros?', 'Tenemos los mejores paquetes para tu fin de semana.', 'http://localhost:3001/uploads/config_1773428472049.jpg', 2, '/uploads/config_1775323657736.png', 'Cabimas, Zulia', 'https://www.instagram.com/donfilete_cabimas/', '', '#FFFFFF', '5xl', '#E5E7EB', 'xl', '', 'correo@correo.com', '', 'sm', '#ff7043', '3xl', '#FFFFFF', 'lg', '#ffffff', 554.4258, '2026-06-01 22:09:53', NULL);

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
  `address` text DEFAULT NULL,
  `profile_image_url` varchar(255) DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT 1,
  `verification_token` varchar(255) DEFAULT NULL,
  `verification_token_expires` datetime DEFAULT NULL,
  `reset_password_token` varchar(255) DEFAULT NULL,
  `reset_password_expires` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `phone`, `identification_id`, `role`, `google_id`, `is_active`, `created_at`, `address`, `profile_image_url`, `is_verified`, `verification_token`, `verification_token_expires`, `reset_password_token`, `reset_password_expires`) VALUES
(2, 'Admin', 'admin@donfilete.com', '$2b$10$otbQZTHOWtSiZYgrwDUJwO2ahLUoInfj.T9SvDHMvUHBigbmjRCZu', NULL, NULL, 'OWNER', NULL, 1, '2026-02-16 15:33:14', NULL, '/uploads/avatar_1776521926392.jpeg', 1, NULL, NULL, NULL, NULL),
(3, 'Jesus Paz', 'jesus@jesus.com', '$2b$10$1dDMuGD5W2z1YgKLPIwnXOE573eZzmEljY7tBTSau.KMo6eFC59Ti', '04246120867', '30086286', 'CUSTOMER', NULL, 1, '2026-02-16 18:48:51', 'Calle Principal Tierranegra Casa #106', NULL, 1, NULL, NULL, NULL, NULL),
(4, 'Test Admin', 'testadmin@donfilete.com', '$2b$10$xKOZt7ond/lONpr4jExS4O01DT5H0jQimrxdh1jjIyRarO1ikvgJS', NULL, NULL, 'ADMIN', NULL, 1, '2026-02-18 03:29:44', NULL, NULL, 1, NULL, NULL, NULL, NULL),
(5, 'empleado', 'empleado@donfilete.com', '$2b$10$S6ThtO9H5eatM34ubx1uLuaa7IcEAVA59GX9W90Rh59E2I.mpGNEq', NULL, NULL, 'EMPLOYEE', NULL, 1, '2026-02-19 03:50:34', NULL, NULL, 1, NULL, NULL, NULL, NULL),
(6, 'juan', 'juab@juan.com', '$2b$10$KWTaBEIllU8SdWCGMnyw3OTyR.TwsDYU4uQSoZ26ILjWd8uoBPPHS', '04245465464', '30086254', 'CUSTOMER', NULL, 1, '2026-02-28 15:07:35', '', NULL, 1, NULL, NULL, NULL, NULL),
(7, 'Jesus', 'cliente@clientenv.com', '$2b$10$OkbQbzLWiv9klmF0PzYReuUh351J.Lwxj00arOH5IqpPn1aI9yCQG', NULL, NULL, 'CUSTOMER', NULL, 1, '2026-04-04 19:42:08', NULL, NULL, 1, NULL, NULL, NULL, NULL),
(8, 'cleinte', 'cliente@cliente.com', '$2b$10$YcPQZWhnsNCzd1dekZ6M8.gBYMWuVO4uF1FD3NqUheoZ5ouT1yo6y', NULL, NULL, 'CUSTOMER', NULL, 1, '2026-04-14 15:39:12', NULL, '/uploads/avatar_1776520347836.jpeg', 1, NULL, NULL, NULL, NULL),
(9, 'cliente123456789', 'cliente1@cliente.com', '$2b$10$/S/oMJQpavvh7obDmAObAOtMW1FQXdCxiw2akAwXu3uDdQYCr0xcu', '', NULL, 'CUSTOMER', NULL, 1, '2026-04-18 13:55:56', '', '/uploads/avatar_1776625605534.jpeg', 1, NULL, NULL, NULL, NULL),
(10, 'nuevo cliente', 'cliente8@cliente.com', '$2b$10$RKXvGS4Vh1f1JAkmg8pjx.b8zYqsrJDHuAOQdd8qSjSM20oTiFsNe', NULL, NULL, 'CUSTOMER', NULL, 1, '2026-04-18 14:14:31', NULL, NULL, 1, NULL, NULL, NULL, NULL),
(11, 'clclcl', 'clclcl@cl.com', '$2b$10$isVBCHwOjii3uUFGuCdE1e6nEkqJ6yermjQcKBLKK0dIZdPjVZDZy', '', NULL, 'CUSTOMER', NULL, 1, '2026-04-18 14:17:59', '', '/uploads/avatar_1776625444701.jpeg', 1, NULL, NULL, NULL, NULL),
(12, 'prueba', 'sssss@correo.com', '$2b$10$whTT5Kq0U5w1PRXvWzJPqOywXa8XnEa4PrGnfrLYyeU44QqVCeRUW', NULL, NULL, 'CUSTOMER', NULL, 1, '2026-04-18 14:29:13', NULL, NULL, 1, NULL, NULL, NULL, NULL),
(13, 'Jesus', 'pazjesus2504@gmail.com', NULL, NULL, NULL, 'CUSTOMER', '105987749710946770892', 1, '2026-05-26 03:04:46', NULL, 'https://lh3.googleusercontent.com/a/ACg8ocIsPgVAQ9gjWuhY21Na8yD8FP0UKq8VKPaDlBCXmdQB2kqqbw=s96-c', 1, NULL, NULL, NULL, NULL),
(14, 'Jesus Paz', 'pazjesus2504@hotmail.com', '$2b$10$iswkpUZB7AfdYrrGu6hbuOLBI2rshvUJsBsMo3MEm521mX2fmj1IG', NULL, 'V-30086286', 'CUSTOMER', NULL, 1, '2026-05-30 23:08:00', NULL, NULL, 1, NULL, NULL, NULL, NULL),
(17, 'jesus paz ', 'cuentasjesuspaz@gmail.com', '$2b$10$rQs2Ng0/uDwIqxjxbtTdd.GmZ9l2TtlcYohUb7IZQGWzoJW9gVZhO', NULL, 'V-30086287', 'CUSTOMER', NULL, 1, '2026-06-02 01:55:56', NULL, NULL, 1, NULL, NULL, NULL, NULL);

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
  ADD UNIQUE KEY `google_id` (`google_id`),
  ADD UNIQUE KEY `unique_identification_id` (`identification_id`);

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
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=43;

--
-- AUTO_INCREMENT de la tabla `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT de la tabla `products`
--
ALTER TABLE `products`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL;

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
