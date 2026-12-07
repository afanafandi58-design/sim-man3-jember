<?php
$user = current_user();
$currentPath = isset($_SERVER['REQUEST_URI']) ? parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) : '/';
$path = (string) $currentPath;
$isDashboard = strpos($path, '/siswa') === false
    && strpos($path, '/import') === false
    && strpos($path, '/settings') === false
    && strpos($path, '/cetak') === false;
$isSiswaList = preg_match('#/siswa/?$#', $path) || preg_match('#/siswa\?#', $path);
$isSiswaForm = strpos($path, '/siswa/create') !== false || strpos($path, '/siswa/edit') !== false;
$isImport = strpos($path, '/import') !== false;
$isSettings = strpos($path, '/settings') !== false;
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php echo e(isset($title) ? $title . ' — ' : ''); ?>Buku Induk MAN 3 Jember</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Public+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?php echo e(url('/assets/css/app.css')); ?>">
</head>
<body>
<div class="shell">
    <div class="topbar">
        <div class="brand">
            Buku Induk
            <small>MAN 3 Jember</small>
        </div>
        <nav class="nav" aria-label="Menu utama">
            <a href="<?php echo e(url('/')); ?>" class="<?php echo $isDashboard ? 'active' : ''; ?>">Dasbor</a>
            <a href="<?php echo e(url('/siswa')); ?>" class="<?php echo ($isSiswaList && !$isSiswaForm) ? 'active' : ''; ?>">Siswa</a>
            <a href="<?php echo e(url('/siswa/create')); ?>" class="<?php echo $isSiswaForm ? 'active' : ''; ?>">Input Manual</a>
            <a href="<?php echo e(url('/import')); ?>" class="<?php echo $isImport ? 'active' : ''; ?>">Upload Excel</a>
            <a href="<?php echo e(url('/settings')); ?>" class="<?php echo $isSettings ? 'active' : ''; ?>">Pengaturan</a>
            <a href="<?php echo e(url('/logout')); ?>">Keluar<?php echo $user ? ' (' . e($user['username']) . ')' : ''; ?></a>
        </nav>
    </div>

    <?php if (!empty($success)): ?>
        <div class="alert alert-success"><?php echo e($success); ?></div>
    <?php endif; ?>
    <?php if (!empty($error)): ?>
        <div class="alert alert-error"><?php echo e($error); ?></div>
    <?php endif; ?>

    <?php
    $contentFile = dirname(__DIR__) . '/' . $content . '.php';
    if ($content === 'dashboard') {
        require dirname(__DIR__) . '/dashboard.php';
    } else {
        require $contentFile;
    }
    ?>
</div>
</body>
</html>
