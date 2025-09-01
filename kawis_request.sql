-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Sep 01, 2025 at 10:51 AM
-- Server version: 10.4.27-MariaDB
-- PHP Version: 8.2.0

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kawis_request`
--

-- --------------------------------------------------------

--
-- Table structure for table `acc`
--

CREATE TABLE `acc` (
  `id` int(11) NOT NULL,
  `username` varchar(50) DEFAULT NULL,
  `nipp` varchar(20) DEFAULT NULL,
  `unit` varchar(100) DEFAULT NULL,
  `nohp` varchar(15) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role` enum('super_admin','admin','pegawai') NOT NULL DEFAULT 'pegawai',
  `status` enum('Pending','Approved') NOT NULL DEFAULT 'Approved',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `remember_token` varchar(255) DEFAULT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `token_expiry` datetime DEFAULT NULL,
  `profile_photo` varchar(255) DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `approved_by` varchar(50) DEFAULT NULL,
  `status_aktif` enum('Aktif','Non-Aktif') NOT NULL DEFAULT 'Aktif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `acc`
--

INSERT INTO `acc` (`id`, `username`, `nipp`, `unit`, `nohp`, `email`, `password`, `role`, `status`, `created_at`, `remember_token`, `reset_token`, `token_expiry`, `profile_photo`, `approved_at`, `approved_by`, `status_aktif`) VALUES
(18, 'Fiby', '76', 'WUC', '089534963123', 'fibyns20@gmail.com', '$2y$10$cbaesJruW28WQiwY8JUopubf414uviZjwtIk7Sepneb7AoIk3.yt6', 'pegawai', 'Approved', '2025-07-30 08:32:25', NULL, 'c4176006154d42611a03b908605f4cb0984d193a68f0d26328479472a35143517c3a1c74724a4ce28365c94704c11a50bfb8', '2025-04-09 18:24:37', '682d90deedb90_WIN_20250304_14_35_18_Pro.jpg', NULL, NULL, 'Aktif'),
(22, 'IT', '100', '', '089', 'wuti@id.com', '$2y$10$RaN7fng9mQsEYjDCWzKnj.09QAXXqCZdhEIfwAiaNZKEJVs179pIW', 'admin', 'Approved', '2025-07-25 03:10:01', NULL, NULL, NULL, '68089c679111d_20250415_134308_789.jpg', NULL, NULL, 'Aktif'),
(23, 'KAI', '1', 'WUTI', '628888889999', 'kaiwisata@kawisata.id', '$2y$10$o4np2vQ1xr8pT5ei/xXYpe.KAP8WVpISeqZVN9hSo.sgSaU65esyK', 'super_admin', 'Approved', '2025-07-30 08:21:32', NULL, NULL, NULL, NULL, '2025-06-20 09:23:46', 'IT', 'Aktif'),
(25, 'irham', '000', 'WUC', '12345678912', 'irham@gmail.com', '$2y$10$bK44cRUrUK52Lp7EBfNCTeOKwVxr5Tg8.EqPkwNpBZ/gg/VTy9.dO', 'pegawai', 'Approved', '2025-07-23 04:37:41', NULL, NULL, NULL, NULL, NULL, NULL, 'Non-Aktif'),
(27, 'salma', '2003', 'WOM', '00000000000', 'salma@gmail.com', '$2y$10$6jYN38yqHp2fe/utSSH.IOo20BaVnn3zkRc2xkd459de3sbKNHhDW', 'pegawai', 'Approved', '2025-07-23 04:13:33', NULL, NULL, NULL, '686c7dcc4ad39_WhatsApp Image 2023-06-17 at 22.31.03.jpg', NULL, NULL, 'Aktif'),
(75, 'fiby', '099', 'WOF', '1098721234', 'fiby@gmail.com', '$2y$10$WilceqBbDuJElSanVvzYXuP1AFDf8Bo5SVr6J.zYFO1oaZnAEc1UW', 'pegawai', 'Approved', '2025-07-25 03:02:49', NULL, NULL, NULL, NULL, NULL, NULL, 'Aktif');

-- --------------------------------------------------------

--
-- Table structure for table `acc_backup`
--

CREATE TABLE `acc_backup` (
  `id` int(11) NOT NULL DEFAULT 0,
  `username` varchar(50) DEFAULT NULL,
  `nipp` varchar(20) DEFAULT NULL,
  `unit` varchar(100) DEFAULT NULL,
  `jabatan` varchar(100) DEFAULT NULL,
  `nohp` varchar(15) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role` enum('IT','User') NOT NULL DEFAULT 'User',
  `status` enum('Pending','Approved') NOT NULL DEFAULT 'Approved',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `remember_token` varchar(255) DEFAULT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `token_expiry` datetime DEFAULT NULL,
  `profile_photo` varchar(255) DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `approved_by` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `acc_backup`
--

INSERT INTO `acc_backup` (`id`, `username`, `nipp`, `unit`, `jabatan`, `nohp`, `email`, `password`, `role`, `status`, `created_at`, `remember_token`, `reset_token`, `token_expiry`, `profile_photo`, `approved_at`, `approved_by`) VALUES
(18, 'Fiby', '76', 'WUC', 'magang', '0895', 'fibyns20@gmail.com', '$2y$10$Loioz4uD/VthbGeOtbrIXearG3Z6IESydI4vwhay5s4nqInMLMNQS', 'User', 'Approved', '2025-06-25 02:50:32', NULL, 'c4176006154d42611a03b908605f4cb0984d193a68f0d26328479472a35143517c3a1c74724a4ce28365c94704c11a50bfb8', '2025-04-09 18:24:37', '682d90deedb90_WIN_20250304_14_35_18_Pro.jpg', NULL, NULL),
(22, 'IT', '100', 'WUC', 'MAGANG IT WUTI', '089', 'magang@id.com', '$2y$10$RaN7fng9mQsEYjDCWzKnj.09QAXXqCZdhEIfwAiaNZKEJVs179pIW', 'IT', 'Approved', '2025-06-24 02:42:31', NULL, NULL, NULL, '68089c679111d_20250415_134308_789.jpg', NULL, NULL),
(23, 'KAI', '1', 'WOM', 'KAI', '+62', 'kawisata@id', '$2y$10$TVEA4gIr8epyiPNGYsf7HO.bhzJOZwX.rfT22W.ZxJb5N3dp4x.3G', 'IT', 'Approved', '2025-06-20 09:23:46', NULL, NULL, NULL, NULL, '2025-06-20 09:23:46', 'IT'),
(25, 'irham', '000', 'WUC', 'karyawan', '123', 'irham@gmail.com', '$2y$10$BOg1fHe4qgM4a75pL/zjiey3hywxiT3AHxOdsNn.3ENZQOE7uFFt2', 'User', 'Approved', '2025-07-04 08:32:05', NULL, NULL, NULL, NULL, NULL, NULL),
(27, 'salma cantik', '2003', 'WUC', 'magang', '0000', 'salma@gmail.com', '$2y$10$6jYN38yqHp2fe/utSSH.IOo20BaVnn3zkRc2xkd459de3sbKNHhDW', 'User', 'Approved', '2025-07-08 02:09:23', NULL, NULL, NULL, '686c7dcc4ad39_WhatsApp Image 2023-06-17 at 22.31.03.jpg', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `pengajuan`
--

CREATE TABLE `pengajuan` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `ticket_number` varchar(50) NOT NULL,
  `nama` varchar(255) DEFAULT NULL,
  `nipp` varchar(50) DEFAULT NULL,
  `unit` varchar(255) DEFAULT NULL,
  `nohp` varchar(15) DEFAULT NULL,
  `kategori_network` varchar(100) DEFAULT NULL,
  `kategori_software` varchar(100) DEFAULT NULL,
  `kategori_hardware` varchar(100) DEFAULT NULL,
  `kategori_teknis` varchar(100) DEFAULT NULL,
  `merk` text DEFAULT NULL,
  `lokasi` varchar(255) DEFAULT NULL,
  `detail` text DEFAULT NULL,
  `note` text DEFAULT NULL,
  `status` enum('pending','in-progress','complete','cancel') DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `approved_at` datetime DEFAULT NULL,
  `approved_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `foto_bukti` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pengajuan`
--

INSERT INTO `pengajuan` (`id`, `user_id`, `ticket_number`, `nama`, `nipp`, `unit`, `nohp`, `kategori_network`, `kategori_software`, `kategori_hardware`, `kategori_teknis`, `merk`, `lokasi`, `detail`, `note`, `status`, `created_at`, `approved_at`, `approved_by`, `updated_at`, `foto_bukti`) VALUES
(63, 18, 'TICKET-20250526042819-318E46', 'FNS', '76', 'WUC', '0895xxx', '-', '-', 'Pengecekan Kerusakan Laptop/PC', '-', 'asad', 'KAI', 'salma minta hasil rekaman zoom', 'zoom rapat', 'complete', '2025-05-26 02:28:19', '2025-07-21 11:26:03', 22, '2025-07-21 09:26:03', NULL),
(70, 18, 'TICKET-20250609143207-79BC6A', 'FNS', '76', 'WUC', '0895xxx', 'Koneksi WiFi (Permintaan/perbaikan jaringan nirkabel)', NULL, NULL, NULL, 'dell', 'bogor', 'koneksi wifi', '-', 'complete', '2025-06-09 12:32:07', '2025-07-21 11:24:06', 22, '2025-07-21 09:24:06', NULL),
(81, 18, 'TICKET-20250619055418-A26F40', 'Fiby', '76', 'WUC', '0895', 'Koneksi VPN (Virtual Private Network)', NULL, NULL, NULL, 'oppo reno 5f', 'kawisata', '2', '2', 'complete', '2025-06-19 03:54:18', '2025-06-30 09:16:27', 22, '2025-06-30 07:16:27', NULL),
(83, 27, 'TICKET-20250620095840-0A747F', 'salma', '2003', 'WUC', '0000', 'Koneksi Printer (Akses printer melalui jaringan) (Data sebelumnya)', '-', '-', 'Dukungan Teknis untuk Kegiatan Khusus (Event, presentasi, dll)', 'hghvh', 'Stasiun Gondangdia Pintu Selatan, Jl. Srikaya I, RT.17/RW.6, Kb. Sirih,. Kec. Menteng, Kota Jakarta Pusat, Daerah Khusus Ibukota Jakarta 10340', 'vfsvrvrevr', 'caewccew', 'in-progress', '2025-06-20 07:58:40', '2025-07-17 09:38:31', 22, '2025-07-23 09:14:38', NULL),
(84, 25, 'TICKET-20250620103541-DB94D7', 'irham', '000', 'WUC', '123', NULL, NULL, 'Pengecekan Kerusakan Laptop/PC', NULL, 'q', 'q', 'q', 'q', 'in-progress', '2025-06-20 08:35:41', NULL, NULL, '2025-07-23 09:14:35', NULL),
(92, 18, 'TICKET-20250626091425-1C7C87', 'Fiby', '76', 'WUC', '0895', NULL, 'Join/Leave Milis, Group Email, Cloud', 'Penggantian Sparepart (Keyboard, RAM, SSD, dll)', NULL, 'all', 'all', 'all', 'all', 'cancel', '2025-06-26 07:14:25', NULL, NULL, '2025-07-23 09:14:33', NULL),
(128, 18, 'TICKET-20250702102810-AF3660', 'Fiby', '76', 'WUC', '0895', 'Koneksi WiFi (Permintaan/perbaikan jaringan nirkabel)', '-', '-', '-', '1', '1', '1', '1', 'cancel', '2025-07-02 08:28:10', NULL, NULL, '2025-07-16 04:15:55', 'bukti_6864ed9af313a_WIN_20250422_13_03_33_Pro.jpg'),
(129, 18, 'TICKET-20250702113747-B0F091', 'Fiby', '76', 'WUC', '0895', 'Koneksi ke Server/Cloud (File sharing dan akses cloud internal)', '', '', 'Dll', '2', '2', '2', '2', 'cancel', '2025-07-02 09:37:47', NULL, NULL, '2025-07-23 09:14:15', 'bukti_686c97f0b1004_Screenshot (6).png'),
(130, 18, 'TICKET-20250702120110-65BF54', 'Fiby', '76', 'WUC', '0895', '-', '-', 'Penambahan Sparepart (RAM, HDD tambahan, dll)', '-', '3', '3', '3', '3', 'in-progress', '2025-07-02 10:01:10', NULL, NULL, '2025-07-29 03:44:02', 'bukti_686504b86cd56_WIN_20250304_14_33_50_Pro.jpg'),
(134, 27, 'TICKET-20250703084324-C82402', 'salma', '2003', 'WUC', '0000', NULL, NULL, NULL, 'Dukungan Teknis untuk Kegiatan Khusus (Event, presentasi, dll)', 'try', 'try', 'try', 'try', 'in-progress', '2025-07-03 06:43:24', '2025-07-16 06:15:57', 22, '2025-07-29 02:30:51', 'bukti_6866268c82070_Desain tanpa judul (2).png'),
(136, 25, 'TICKET-20250704103228-C090E6', 'irham', '000', 'WUC', '123', 'Koneksi LAN (Kabel jaringan lokal)', NULL, NULL, NULL, 'qwer', 'asd', 'zxc', '1234', 'in-progress', '2025-07-04 08:32:28', NULL, NULL, '2025-07-29 02:24:52', 'bukti_6867919c072ca_Screenshot (6).png'),
(137, 25, 'TICKET-20250704103249-1177C1', 'irham', '000', 'WUC', '123', NULL, 'Join/Leave Milis, Group Email, Cloud', NULL, 'Migrasi Data (Pindah laptop, backup data)', 'all', 'gondang', 'i', 'POUI', 'in-progress', '2025-07-04 08:32:49', NULL, NULL, '2025-07-29 02:17:31', ''),
(138, 25, 'TICKET-20250704103319-F4BACF', 'irham', '000', 'WUC', '123', 'Koneksi LAN (Kabel jaringan lokal)', NULL, NULL, 'Lost & Found (Laporan kehilangan/perangkat tertinggal)', '0987', 'oiuy', 'lkj', '.,mnb', 'complete', '2025-07-04 08:33:19', NULL, NULL, '2025-07-29 02:17:23', ''),
(139, 27, 'TICKET-20250707065125-D9AC35', 'salma', '2003', 'WUC', '0000', 'Koneksi WiFi (Permintaan/perbaikan jaringan nirkabel)', NULL, 'Perbaikan Perangkat (Laptop, PC, Printer)', NULL, 'gtr', 'gtr', 'gt', 'rg', 'in-progress', '2025-07-07 04:51:25', NULL, NULL, '2025-07-25 08:22:43', 'bukti_686b524d9a857_meng (2).jpg'),
(146, 27, 'TICKET-20250721120022-6244C4', 'salma cantik', '2003', 'WOM', '0000', NULL, NULL, NULL, 'Permintaan Livret Aset / Inventaris IT', 'oppo reno 5f', 'gondang', 'kawis', ' kawis', 'in-progress', '2025-07-21 10:00:22', '2025-07-23 11:12:22', 22, '2025-07-23 09:13:19', 'bukti_687e0fb623f41_ChatGPT Image Jul 21, 2025, 11_50_03 AM.png'),
(158, 75, 'IT-20250725-EE6B95', 'fiby', '099', 'WOF', '1098721234', 'Koneksi LAN (Kabel jaringan lokal)', '', '', 'Permintaan Livret Aset / Inventaris IT', 'samsung a51', 'gondang', 'saya mau connectn wifi printer dll untuk kebutuhan magang', NULL, 'in-progress', '2025-07-25 08:48:10', NULL, NULL, '2025-07-29 02:12:40', ''),
(159, 75, 'IT-20250729-5C5211', 'fiby', '099', 'WOF', '1098721234', 'Koneksi ke Server/Cloud (File sharing dan akses cloud internal)', 'Join/Leave Milis, Group Email, Cloud', 'Penambahan Sparepart (RAM, HDD tambahan, dll)', 'Permintaan Livret Aset / Inventaris IT, Permintaan Rekaman Zoom (Penyimpanan Cloud)', 'laptop', 'kawisata gondangdia', 'bismillah', NULL, 'cancel', '2025-07-29 02:38:35', NULL, NULL, '2025-07-29 03:49:24', 'bukti_6888342b95940_SuratPernyataanCakahim-2526-400.png'),
(161, 75, 'IT-20250729-F076B6', 'fiby', '099', 'WOF', '1098721234', 'Koneksi LAN (Kabel jaringan lokal)', '', 'Perbaikan Perangkat (Laptop, PC, Printer), Penggantian Sparepart (Keyboard, RAM, SSD, dll), Penambah', '', 'q', 'q', 'q', NULL, 'pending', '2025-07-29 09:44:10', NULL, NULL, '2025-07-29 10:23:24', ''),
(162, 27, 'IT-20250730-2EDAA8', 'salma', '2003', 'WOM', '00000000000', 'Koneksi Printer (Akses printer melalui jaringan)', 'Instalasi Software / Aplikasi / Printer', '', '', 'Laptop HP', 'Lantai bawah Unit IT', 'Laptop butuh connect ke printer dan instalasi software ', NULL, 'pending', '2025-07-30 04:03:54', NULL, NULL, '2025-07-30 04:03:54', 'bukti_688999aae109d_Cuplikan layar 2024-10-31 162121.png'),
(164, 75, 'IT-20250730-98136B', 'fiby', '099', 'WOF', '1098721234', 'Koneksi LAN (Kabel jaringan lokal)', 'Reset Password (Email, VPN, RTS, SAP), Join/Leave Milis, Group Email, Cloud', 'Penggantian Sparepart (Keyboard, RAM, SSD, dll), Penambahan Sparepart (RAM, HDD tambahan, dll), Peng', 'Permintaan Spesifikasi Teknis & RAB (Perencanaan pengadaan), Dukungan Teknis untuk Kegiatan Khusus (', 'oppo reno 5f', 'kawisata', 'qwert', NULL, 'cancel', '2025-07-30 08:35:50', NULL, NULL, '2025-07-30 08:37:28', ''),
(165, 75, 'IT-20250730-F17D79', 'fiby', '099', 'WOF', '1098721234', 'Koneksi WiFi (Permintaan/perbaikan jaringan nirkabel), Koneksi Printer (Akses printer melalui jaring', '', '', '', 'hp samsung', 'gondang kawisata', 'koneksi ke seluruhan untuk kebutuhan magang di kawisata WUTI', NULL, 'pending', '2025-07-30 08:41:22', NULL, NULL, '2025-07-30 08:44:20', 'bukti_6889dab2a73c0_kawis.png');

-- --------------------------------------------------------

--
-- Table structure for table `pengajuan_log`
--

CREATE TABLE `pengajuan_log` (
  `id` int(11) NOT NULL,
  `pengajuan_id` int(11) NOT NULL,
  `status_lama` varchar(50) DEFAULT NULL,
  `status_baru` varchar(50) DEFAULT NULL,
  `diubah_oleh` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pengajuan_log`
--

INSERT INTO `pengajuan_log` (`id`, `pengajuan_id`, `status_lama`, `status_baru`, `diubah_oleh`, `created_at`) VALUES
(1, 151, 'pending', 'pending', 22, '2025-07-24 03:46:26'),
(2, 151, 'pending', 'pending', 22, '2025-07-24 03:46:55'),
(3, 151, 'pending', 'pending', 22, '2025-07-24 03:53:24'),
(4, 151, 'pending', 'pending', 22, '2025-07-24 03:56:01'),
(5, 151, 'pending', 'pending', 22, '2025-07-24 03:58:10'),
(6, 0, 'pending', 'in-progress', 22, '2025-07-24 03:59:44'),
(7, 0, 'pending', 'in-progress', 22, '2025-07-24 04:03:51'),
(8, 0, 'pending', 'complete', 22, '2025-07-24 04:03:57'),
(9, 151, 'in-progress', 'pending', 22, '2025-07-24 04:07:44'),
(10, 151, 'pending', 'pending', 22, '2025-07-24 04:07:44'),
(11, 151, 'pending', 'complete', 22, '2025-07-24 04:07:54'),
(12, 151, 'complete', 'complete', 22, '2025-07-24 04:07:54'),
(13, 151, 'complete', 'pending', 22, '2025-07-24 04:12:51'),
(14, 151, 'pending', 'pending', 22, '2025-07-24 04:12:51'),
(15, 157, 'pending', 'in-progress', 22, '2025-07-25 04:25:16'),
(16, 157, 'in-progress', 'complete', 22, '2025-07-25 04:25:23'),
(17, 157, 'complete', 'cancel', 22, '2025-07-25 04:25:28'),
(18, 157, 'cancel', 'complete', 22, '2025-07-25 04:25:57'),
(19, 157, 'complete', 'in-progress', 22, '2025-07-25 04:41:57'),
(20, 156, 'pending', 'in-progress', 22, '2025-07-25 04:44:44'),
(21, 139, 'pending', 'in-progress', 22, '2025-07-25 08:22:43'),
(22, 157, 'in-progress', 'pending', 22, '2025-07-25 08:47:27'),
(23, 156, 'in-progress', 'pending', 22, '2025-07-25 08:47:29'),
(24, 150, 'cancel', 'pending', 22, '2025-07-25 08:47:30'),
(25, 158, 'pending', 'in-progress', 22, '2025-07-25 09:20:16'),
(26, 158, 'in-progress', 'complete', 22, '2025-07-25 09:21:43'),
(27, 158, 'complete', 'pending', 22, '2025-07-25 09:21:52'),
(28, 158, 'pending', 'in-progress', 22, '2025-07-25 09:21:54'),
(29, 158, 'in-progress', 'complete', 22, '2025-07-29 02:12:38'),
(30, 158, 'complete', 'in-progress', 22, '2025-07-29 02:12:40'),
(31, 138, 'pending', 'in-progress', 22, '2025-07-29 02:16:30'),
(32, 138, 'in-progress', 'complete', 22, '2025-07-29 02:17:23'),
(33, 137, 'pending', 'in-progress', 22, '2025-07-29 02:17:31'),
(34, 136, 'pending', 'in-progress', 22, '2025-07-29 02:24:52'),
(35, 134, 'pending', 'in-progress', 22, '2025-07-29 02:30:51'),
(36, 159, 'pending', 'in-progress', 22, '2025-07-29 02:40:32'),
(37, 159, 'in-progress', 'complete', 22, '2025-07-29 03:01:15'),
(38, 130, 'pending', 'in-progress', 22, '2025-07-29 03:44:02'),
(39, 159, 'complete', 'cancel', 22, '2025-07-29 03:49:24'),
(40, 164, 'pending', 'cancel', 22, '2025-07-30 08:37:28');

-- --------------------------------------------------------

--
-- Table structure for table `request_limits`
--

CREATE TABLE `request_limits` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL COMMENT 'NULL for global limit',
  `limit_value` int(11) NOT NULL,
  `created_by` int(11) NOT NULL COMMENT 'IT/admin who set this limit',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `request_limits`
--

INSERT INTO `request_limits` (`id`, `user_id`, `limit_value`, `created_by`, `created_at`, `updated_at`) VALUES
(57, 0, 2, 22, '2025-06-19 03:58:42', '2025-06-19 03:58:42'),
(58, NULL, 2, 22, '2025-06-19 04:18:23', '2025-06-19 04:18:23'),
(59, NULL, 3, 22, '2025-06-19 04:18:39', '2025-06-19 04:18:39'),
(60, NULL, 3, 22, '2025-06-19 04:18:40', '2025-06-19 04:18:40'),
(61, NULL, 4, 22, '2025-06-19 04:19:04', '2025-06-19 04:19:04'),
(62, NULL, 3, 22, '2025-06-19 04:19:14', '2025-06-19 04:19:14'),
(63, NULL, 4, 22, '2025-06-19 04:19:23', '2025-06-19 04:19:23'),
(64, NULL, 2, 22, '2025-06-19 04:19:29', '2025-06-19 04:19:29'),
(65, NULL, 4, 22, '2025-06-26 02:56:44', '2025-06-26 02:56:44'),
(66, NULL, 3, 22, '2025-06-26 02:57:46', '2025-06-26 02:57:46'),
(67, NULL, 4, 22, '2025-06-26 07:13:40', '2025-06-26 07:13:40'),
(68, NULL, 3, 22, '2025-06-26 07:20:39', '2025-06-26 07:20:39'),
(69, NULL, 5, 22, '2025-07-21 09:15:43', '2025-07-21 09:15:43'),
(70, NULL, 2, 22, '2025-07-21 09:18:00', '2025-07-21 09:18:00'),
(71, NULL, 3, 22, '2025-07-21 09:46:37', '2025-07-21 09:46:37'),
(72, NULL, 2, 22, '2025-07-21 09:47:44', '2025-07-21 09:47:44'),
(73, NULL, 9, 22, '2025-07-21 09:53:48', '2025-07-21 09:53:48'),
(74, NULL, 3, 22, '2025-07-23 09:27:38', '2025-07-23 09:27:38'),
(75, NULL, 2, 22, '2025-07-25 03:04:45', '2025-07-25 03:04:45');

-- --------------------------------------------------------

--
-- Table structure for table `service_options`
--

CREATE TABLE `service_options` (
  `id` varchar(20) NOT NULL,
  `category` enum('network','software','hardware','support') NOT NULL,
  `label` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_by` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `service_options`
--

INSERT INTO `service_options` (`id`, `category`, `label`, `description`, `is_active`, `created_at`, `created_by`) VALUES
('hardware_1', 'hardware', 'Perbaikan Laptop', 'Perbaikan hardware laptop/PC', 1, '2025-06-24 08:51:17', NULL),
('network_1', 'network', 'Koneksi WiFi', 'Permintaan/perbaikan jaringan nirkabel', 1, '2025-06-24 08:51:17', NULL),
('network_2', 'network', 'Koneksi LAN', 'Kabel jaringan lokal', 1, '2025-06-24 08:51:17', NULL),
('software_1', 'software', 'Instalasi Office', 'Instalasi Microsoft Office', 1, '2025-06-24 08:51:17', NULL),
('support_1', 'support', 'Training Software', 'Pelatihan penggunaan software', 1, '2025-06-24 08:51:17', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `units`
--

CREATE TABLE `units` (
  `id` int(11) NOT NULL,
  `nama_unit` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `units`
--

INSERT INTO `units` (`id`, `nama_unit`) VALUES
(2, 'WKF'),
(11, 'WOA'),
(5, 'WOF'),
(4, 'WOL'),
(3, 'WOM'),
(40, 'WU'),
(1, 'WUC'),
(22, 'WUTI');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `acc`
--
ALTER TABLE `acc`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `nipp` (`nipp`),
  ADD UNIQUE KEY `nohp` (`nohp`);

--
-- Indexes for table `pengajuan`
--
ALTER TABLE `pengajuan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);
ALTER TABLE `pengajuan` ADD FULLTEXT KEY `nipp` (`nipp`,`unit`,`nohp`);

--
-- Indexes for table `pengajuan_log`
--
ALTER TABLE `pengajuan_log`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `request_limits`
--
ALTER TABLE `request_limits`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_limit` (`user_id`);

--
-- Indexes for table `service_options`
--
ALTER TABLE `service_options`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `units`
--
ALTER TABLE `units`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nama_unit` (`nama_unit`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `acc`
--
ALTER TABLE `acc`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=76;

--
-- AUTO_INCREMENT for table `pengajuan`
--
ALTER TABLE `pengajuan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=166;

--
-- AUTO_INCREMENT for table `pengajuan_log`
--
ALTER TABLE `pengajuan_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `request_limits`
--
ALTER TABLE `request_limits`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=76;

--
-- AUTO_INCREMENT for table `units`
--
ALTER TABLE `units`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `pengajuan`
--
ALTER TABLE `pengajuan`
  ADD CONSTRAINT `pengajuan_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `acc` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
