-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: nrfashion1
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `actor_role` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `action` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `time_label` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES ('LOG-1','Owner','Connected MySQL database (nr fashion bd)','Today, 10:00 AM','2026-12-23 16:34:50'),('LOG-2','Order Moderator','Confirmed ORD-902 (bKash ৳2,100 verified)','Today, 2:15 PM','2026-12-23 16:34:50'),('LOG-3','Dispatch Staff','Booked ORD-903 with Steadfast (ST-49921)','Yesterday','2026-12-23 16:34:50'),('LOG-87200','Website Storefront','New customer order #ORD-1465 (৳1,380) by coregen noyon','Just now','2026-12-23 16:34:50');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupons`
--

DROP TABLE IF EXISTS `coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupons` (
  `code` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `discount_percent` int NOT NULL,
  `min_order` int NOT NULL DEFAULT '0',
  `status` varchar(24) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupons`
--

LOCK TABLES `coupons` WRITE;
/*!40000 ALTER TABLE `coupons` DISABLE KEYS */;
INSERT INTO `coupons` VALUES ('EID2026',15,3000,'Active'),('NR10',10,1500,'Active');
/*!40000 ALTER TABLE `coupons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_accounts`
--

DROP TABLE IF EXISTS `customer_accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_accounts` (
  `id` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(180) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `city` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Inside Dhaka',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_accounts`
--

LOCK TABLES `customer_accounts` WRITE;
/*!40000 ALTER TABLE `customer_accounts` DISABLE KEYS */;
/*!40000 ALTER TABLE `customer_accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tier` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'New Customer',
  `total_orders` int NOT NULL DEFAULT '0',
  `total_spent` int NOT NULL DEFAULT '0',
  `last_order_date` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `preferred_size` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `preferred_length` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES ('CUST-101','Sadia Sultana','01712-345678','sadia.sultana@gmail.com','House 12, Road 4, Dhanmondi, Dhaka','Inside Dhaka','VIP Platinum',3,12400,'Today','VIP Client. Loves Joypuri 3pcs and Korean Nida abayas. Highly responsive.','Size M','54\"'),('CUST-102','Nusrat Jahan','01823-456789','nusrat.jahan@yahoo.com','GEC Circle, East Nasirabad, Chittagong','Outside Dhaka','Gold Loyal',2,6800,'Today','Always pays 100% advance via bKash.','Standard','52\"'),('CUST-103','Ayesha Siddiqa','01911-223344','ayesha.s@outlook.com','Sector 7, Road 11, Uttara, Dhaka','Inside Dhaka','Regular',1,1330,'Yesterday','Khimar buyer.','Free Size','56\"'),('CUST-432','coregen noyon','01978833002',NULL,'Purana Paltan, Dhaka','Inside Dhaka','New Customer',1,1300,'Today',NULL,'Standard (185x75cm)',NULL);
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expenses`
--

DROP TABLE IF EXISTS `expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expenses` (
  `id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` int NOT NULL,
  `usd_amount` decimal(10,2) DEFAULT NULL,
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_label` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expenses`
--

LOCK TABLES `expenses` WRITE;
/*!40000 ALTER TABLE `expenses` DISABLE KEYS */;
INSERT INTO `expenses` VALUES ('EXP-101','Facebook Ads',3660,30.00,'Meta Conversion Campaign - Indian Joypuri 3pcs','Today','2026-12-23 16:34:50'),('EXP-102','Packaging & Box',1850,NULL,'100 pcs Luxury Gold-Stamped Mailer Boxes + Tissue','Yesterday','2026-12-23 16:34:50'),('EXP-103','Karigor / Tailor',4500,NULL,'Rahim Master - Stitching advance for Batch #NR-14','2 days ago','2026-12-23 16:34:50');
/*!40000 ALTER TABLE `expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fabrics`
--

DROP TABLE IF EXISTS `fabrics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fabrics` (
  `id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `color` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `yards` int NOT NULL DEFAULT '0',
  `cost_per_yard` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fabrics`
--

LOCK TABLES `fabrics` WRITE;
/*!40000 ALTER TABLE `fabrics` DISABLE KEYS */;
INSERT INTO `fabrics` VALUES ('FAB-1','Korean Nida (Premium Silk)','Noir Black',115,280),('FAB-2','Joypuri Print Cotton','Crimson & Mustard',95,220),('FAB-3','Georgette Chiffon','Mink Rose / Champagne',180,140),('FAB-4','Pure Slab Cotton','Jet Black',60,240);
/*!40000 ALTER TABLE `fabrics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `karigor_batches`
--

DROP TABLE IF EXISTS `karigor_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `karigor_batches` (
  `id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `master_tailor` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `due_date` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Cutting',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `karigor_batches`
--

LOCK TABLES `karigor_batches` WRITE;
/*!40000 ALTER TABLE `karigor_batches` DISABLE KEYS */;
INSERT INTO `karigor_batches` VALUES ('B-14','BATCH-NR-14','NR-213','Short Abaya (Casual Open Front)','Rahim Master',30,'Tomorrow, 5:00 PM','Stitching'),('B-15','BATCH-NR-15','NR-204','Slab Cotton Khimar (Premium Flow)','Kamal Tailor',20,'Monday','Cutting');
/*!40000 ALTER TABLE `karigor_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `matrix_stock`
--

DROP TABLE IF EXISTS `matrix_stock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `matrix_stock` (
  `id` varchar(96) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `color` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `size` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `length_val` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `pre_order_allowed` tinyint(1) NOT NULL DEFAULT '1',
  `min_threshold` int NOT NULL DEFAULT '3',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `matrix_stock`
--

LOCK TABLES `matrix_stock` WRITE;
/*!40000 ALTER TABLE `matrix_stock` DISABLE KEYS */;
INSERT INTO `matrix_stock` VALUES ('NR-204-BLK-FS-54','NR-204','Jet Black','Free Size','54\"',8,1,4),('NR-204-BLK-FS-56','NR-204','Jet Black','Free Size','56\"',3,1,3),('NR-213-BLK-L-50','NR-213','Noir Black','L','50\"',5,1,3),('NR-213-BLK-L-52','NR-213','Noir Black','L','52\"',4,1,3),('NR-213-BLK-M-50','NR-213','Noir Black','M','50\"',7,1,3),('NR-213-BLK-M-52','NR-213','Noir Black','M','52\"',2,1,5),('NR-213-BLK-S-48','NR-213','Noir Black','S','48\"',4,1,3),('NR-213-BLK-S-50','NR-213','Noir Black','S','50\"',6,1,3);
/*!40000 ALTER TABLE `matrix_stock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_name` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `item` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `line_items_json` json DEFAULT NULL,
  `tailoring_note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `tailoring_fee` int DEFAULT NULL,
  `price` int NOT NULL,
  `delivery_charge` int NOT NULL DEFAULT '80',
  `advance_paid` int NOT NULL DEFAULT '0',
  `payment_method` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Cash on Delivery',
  `trx_id` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending',
  `courier` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Steadfast Courier',
  `tracking_id` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `consignment_id` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `source` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `risk_score` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `courier_settled` tinyint(1) NOT NULL DEFAULT '0',
  `date_label` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES ('ORD-1465','coregen noyon','01978833002','Purana Paltan, Dhaka','Inside Dhaka','Malaysian Readymade Hijab (+1 more)','Malaysian Readymade Hijab (Standard (185x75cm), Jet Black ×1) | Malaysian Readymade Hijab (Standard (185x75cm), Mocha Brown ×1)',2,'[{\"name\": \"Malaysian Readymade Hijab\", \"size\": \"Standard (185x75cm)\", \"color\": \"Jet Black\", \"price\": 650, \"quantity\": 1, \"productId\": \"NR-201\"}, {\"name\": \"Malaysian Readymade Hijab\", \"size\": \"Standard (185x75cm)\", \"color\": \"Mocha Brown\", \"price\": 650, \"quantity\": 1, \"productId\": \"NR-201\"}]',NULL,NULL,1300,80,0,'Cash on Delivery',NULL,'Pending','Steadfast Courier',NULL,NULL,'Website',NULL,'First Timer',0,'Today, 06:48 PM','2026-12-23 16:34:50'),('ORD-901','Sadia Sultana','01712-345678','House 12, Road 4, Dhanmondi, Dhaka','Inside Dhaka','Indian Joypuri 3pcs','Size: M (38-40) • Joypuri Red & Mustard',1,NULL,NULL,NULL,3200,80,200,'Cash on Delivery','9X8829A1','Pending','Steadfast Courier',NULL,NULL,'WhatsApp',NULL,'Trusted',0,'Today, 4:20 PM','2026-12-23 16:34:50'),('ORD-902','Nusrat Jahan','01823-456789','GEC Circle, East Nasirabad, Chittagong','Outside Dhaka','Malaysian Readymade Hijab (Set of 3)','Dusty Rose, Champagne, Jet Black',3,NULL,NULL,NULL,1950,150,2100,'bKash','BK77301K','Confirmed','Pathao Courier','PTH-88301',NULL,'Facebook',NULL,'Trusted',0,'Today, 2:15 PM','2026-12-23 16:34:50'),('ORD-903','Ayesha Siddiqa','01911-223344','Sector 7, Road 11, Uttara, Dhaka','Inside Dhaka','Slab Cotton Khimar (Premium Flow)','Free Size • Length: 56\" • Jet Black',1,NULL,NULL,NULL,1250,80,0,'Cash on Delivery',NULL,'Shipped','Steadfast Courier','ST-49921','CID-94812','Website',NULL,'First Timer',0,'Yesterday','2026-12-23 16:34:50'),('ORD-904','Tahmina Akter','01755-998877','Zindabazar, Amberkhana Point, Sylhet','Outside Dhaka','Indian 3pcs (Embroidered Collection)','Size: L (42) • Champagne Cream',1,NULL,NULL,NULL,3450,150,0,'Cash on Delivery',NULL,'Pending','Steadfast Courier',NULL,NULL,'WhatsApp','Outside Dhaka without courier advance - Call for ৳150 bKash confirmation','High COD Risk',0,'Today, 11:30 AM','2026-12-23 16:34:50');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_reviews`
--

DROP TABLE IF EXISTS `product_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_reviews` (
  `id` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reviewer_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Dhaka',
  `rating` int NOT NULL DEFAULT '5',
  `comment` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_approved` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_reviews`
--

LOCK TABLES `product_reviews` WRITE;
/*!40000 ALTER TABLE `product_reviews` DISABLE KEYS */;
INSERT INTO `product_reviews` VALUES ('REV-101','NR-221','Sadia Sultana','Dhanmondi, Dhaka',5,'The Joypuri print fabric is 100% pure cotton, super breathable and comfortable. Perfect stitching and prompt delivery.',1,'2026-12-09 23:24:40'),('REV-102','NR-201','Nusrat Jahan','Chittagong',5,'The Malaysian Georgette drape is effortless to style without slipping. Love the dusty rose shade!',1,'2026-12-09 23:24:40'),('REV-103','NR-204','Ayesha Siddiqa','Uttara, Dhaka',5,'Full coverage modest khimar with pure slab cotton. Very light on head and completely non-see-through.',1,'2026-12-09 23:24:40');
/*!40000 ALTER TABLE `product_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sub_category` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` int NOT NULL,
  `cost_price` int DEFAULT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `fabric` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `colors_json` json NOT NULL,
  `sizes_json` json NOT NULL,
  `lengths_json` json DEFAULT NULL,
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'In Stock',
  `image` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `compare_at_price` int DEFAULT NULL,
  `discount_percent` int DEFAULT NULL,
  `is_hot` tinyint(1) NOT NULL DEFAULT '0',
  `is_best_seller` tinyint(1) NOT NULL DEFAULT '0',
  `combo_offer_json` json DEFAULT NULL,
  `description` longtext COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_settings`
--

DROP TABLE IF EXISTS `store_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_settings` (
  `setting_key` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `setting_value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_settings`
--

LOCK TABLES `store_settings` WRITE;
/*!40000 ALTER TABLE `store_settings` DISABLE KEYS */;
INSERT INTO `store_settings` VALUES ('delivery_inside','80'),('delivery_outside','150'),('steadfast_key',''),('steadfast_secret',''),('support_phone','01700-000000');
/*!40000 ALTER TABLE `store_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'nrfashion1'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-25  5:42:19
