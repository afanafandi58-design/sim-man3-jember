<div class="page-hero">
    <span class="eyebrow">MAN 3 Jember</span>
    <h1>Buku Induk</h1>
    <p>Kelola data induk siswa secara daring — input manual, impor Excel, dan cetak/PDF lembar resmi untuk eviden layanan Zona Integritas.</p>
    <div class="hero-meta">
        <div class="item">
            <span class="label">Total siswa</span>
            <div class="value"><?php echo (int) $totalSiswa; ?></div>
        </div>
        <div class="item">
            <span class="label">NSM</span>
            <div class="value"><?php echo e($sekolah['nsm']); ?></div>
        </div>
        <div class="item">
            <span class="label">NPSN</span>
            <div class="value"><?php echo e($sekolah['npsn']); ?></div>
        </div>
        <div class="item">
            <span class="label">Satuan pendidikan</span>
            <div class="value" style="font-size:1.15rem;"><?php echo e($sekolah['nama']); ?></div>
        </div>
    </div>
</div>

<div class="quick-actions">
    <a class="btn" href="<?php echo e(url('/siswa/create')); ?>">Tambah siswa</a>
    <a class="btn btn-secondary" href="<?php echo e(url('/import')); ?>">Upload Excel</a>
    <a class="btn btn-secondary" href="<?php echo e(url('/siswa')); ?>">Lihat daftar</a>
</div>

<?php if (!empty($tingkatList)): ?>
    <div class="panel">
        <h2>Tingkat terdaftar</h2>
        <p style="margin:0;color:var(--muted);font-size:0.95rem;">
            <?php echo e(implode(', ', $tingkatList)); ?>
        </p>
    </div>
<?php endif; ?>
