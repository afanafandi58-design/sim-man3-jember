<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Masuk — Buku Induk MAN 3 Jember</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Public+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?php echo e(url('/assets/css/app.css')); ?>">
</head>
<body>
<div class="login-wrap">
    <div class="login-stage">
        <div class="login-brand">
            <span class="eyebrow">MAN 3 Jember</span>
            <h1><span>Buku Induk</span></h1>
            <p class="tagline">Sistem administrasi data induk siswa — eviden layanan Zona Integritas.</p>
            <div class="accent-line" aria-hidden="true"></div>
        </div>
        <div class="login-card">
            <p class="hint">Masuk sebagai administrator untuk mengelola data siswa, impor Excel, dan cetak lembar induk.</p>
            <?php if (!empty($error)): ?>
                <div class="alert alert-error"><?php echo e($error); ?></div>
            <?php endif; ?>
            <form method="post" action="<?php echo e(url('/login')); ?>">
                <?php echo csrf_field(); ?>
                <div class="field">
                    <label for="username">Username</label>
                    <input type="text" id="username" name="username" required autofocus autocomplete="username">
                </div>
                <div class="field">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" required autocomplete="current-password">
                </div>
                <button class="btn" type="submit" style="width:100%;margin-top:8px;">Masuk</button>
            </form>
        </div>
    </div>
</div>
</body>
</html>
