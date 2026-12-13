<?php
/**
 * Berita (Posts) — izinkan tanggal terbit mundur (hari/bulan lalu).
 *
 * WordPress inti sudah mendukung backdate; berkas ini:
 * - menjaga tanggal yang dipilih admin tidak diganti ke "sekarang";
 * - memastikan daftar Berita publik diurutkan by date DESC tanpa filter bulan berjalan;
 * - memastikan kontrol tanggal di editor (classic/block) tidak terkunci ke bulan ini.
 *
 * @package Man3_Hijau_Dingin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Hormati tanggal yang dikirim editor (termasuk masa lalu).
 *
 * @param array $data    Data post yang akan disimpan.
 * @param array $postarr Data mentah dari request.
 * @return array
 */
function man3_berita_preserve_post_date( $data, $postarr ) {
	if ( empty( $data['post_type'] ) || 'post' !== $data['post_type'] ) {
		return $data;
	}

	/* Jangan paksa "sekarang" jika admin mengisi tanggal eksplisit. */
	if ( ! empty( $postarr['post_date'] ) && '0000-00-00 00:00:00' !== $postarr['post_date'] ) {
		$data['post_date'] = $postarr['post_date'];
		if ( ! empty( $postarr['post_date_gmt'] ) && '0000-00-00 00:00:00' !== $postarr['post_date_gmt'] ) {
			$data['post_date_gmt'] = $postarr['post_date_gmt'];
		} else {
			$data['post_date_gmt'] = get_gmt_from_date( $postarr['post_date'] );
		}
	}

	/*
	 * Classic editor: aa/mm/jj/hh/mn (+ ss).
	 * Bangun ulang tanggal jika field timestamp diisi (termasuk bulan lalu).
	 */
	if ( isset( $_POST['aa'], $_POST['mm'], $_POST['jj'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$aa = (int) wp_unslash( $_POST['aa'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$mm = (int) wp_unslash( $_POST['mm'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$jj = (int) wp_unslash( $_POST['jj'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$hh = isset( $_POST['hh'] ) ? (int) wp_unslash( $_POST['hh'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$mn = isset( $_POST['mn'] ) ? (int) wp_unslash( $_POST['mn'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$ss = isset( $_POST['ss'] ) ? (int) wp_unslash( $_POST['ss'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized

		if ( $aa >= 1970 && $mm >= 1 && $mm <= 12 && $jj >= 1 && $jj <= 31 ) {
			$jj   = min( $jj, (int) gmdate( 't', gmmktime( 0, 0, 0, $mm, 1, $aa ) ) );
			$date = sprintf( '%04d-%02d-%02d %02d:%02d:%02d', $aa, $mm, $jj, $hh, $mn, $ss );
			if ( wp_checkdate( $mm, $jj, $aa, $date ) ) {
				$data['post_date']     = $date;
				$data['post_date_gmt'] = get_gmt_from_date( $date );
				/* Status tetap publish meskipun tanggal di masa lalu (bukan "future"). */
				if ( ! empty( $data['post_status'] ) && 'future' === $data['post_status'] && strtotime( $date ) <= time() ) {
					$data['post_status'] = 'publish';
				}
			}
		}
	}

	return $data;
}
add_filter( 'wp_insert_post_data', 'man3_berita_preserve_post_date', 20, 2 );

/**
 * REST API (block editor) — tanggal masa lalu tetap publish (bukan future).
 *
 * @param stdClass        $prepared Prepared post.
 * @param WP_REST_Request $request  Request.
 * @return stdClass
 */
function man3_berita_rest_preserve_date( $prepared, $request ) {
	if ( empty( $prepared->post_type ) || 'post' !== $prepared->post_type ) {
		return $prepared;
	}
	$local = ! empty( $prepared->post_date ) ? strtotime( $prepared->post_date ) : false;
	if ( false === $local ) {
		$date = $request->get_param( 'date' );
		if ( is_string( $date ) && $date ) {
			$local = strtotime( $date );
		}
	}
	if ( $local && $local <= time() && ! empty( $prepared->post_status ) && 'future' === $prepared->post_status ) {
		$prepared->post_status = 'publish';
	}
	return $prepared;
}
add_filter( 'rest_pre_insert_post', 'man3_berita_rest_preserve_date', 20, 2 );

/**
 * Pastikan query Berita publik (blog / category / home loop) by date DESC, tanpa filter bulan ini.
 *
 * @param WP_Query $query Query.
 */
function man3_berita_public_order( $query ) {
	if ( is_admin() || ! $query->is_main_query() ) {
		return;
	}
	if ( ! ( $query->is_home() || $query->is_category() || $query->is_tag() || $query->is_archive() ) ) {
		return;
	}
	/* Hapus date_query yang membatasi ke bulan/tahun berjalan (jika ada dari plugin). */
	$dq = $query->get( 'date_query' );
	if ( ! empty( $dq ) && is_array( $dq ) ) {
		$query->set( 'date_query', array() );
	}
	if ( ! $query->get( 'orderby' ) ) {
		$query->set( 'orderby', 'date' );
	}
	if ( ! $query->get( 'order' ) ) {
		$query->set( 'order', 'DESC' );
	}
}
add_action( 'pre_get_posts', 'man3_berita_public_order', 30 );

/**
 * Beranda: 5 berita terbaru by tanggal terbit (termasuk backdate).
 *
 * @param array $args WP_Query args from front-page (via filter if present).
 * @return array
 */
function man3_berita_front_query_args( $args ) {
	$args['orderby']        = 'date';
	$args['order']          = 'DESC';
	$args['post_status']    = 'publish';
	$args['ignore_sticky']  = true;
	unset( $args['date_query'], $args['year'], $args['monthnum'], $args['day'] );
	return $args;
}

/**
 * Admin assets: buka kontrol tanggal, pastikan bulan bisa diganti.
 *
 * @param string $hook Hook.
 */
function man3_berita_admin_date_assets( $hook ) {
	if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
		return;
	}
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( $screen && isset( $screen->post_type ) && 'post' !== $screen->post_type ) {
		return;
	}

	$css = '
		#timestampdiv select#mm option { display: block !important; }
		#timestampdiv input#aa, #timestampdiv input#jj, #timestampdiv select#mm,
		#timestampdiv input#hh, #timestampdiv input#mn { pointer-events: auto !important; opacity: 1 !important; }
		.components-datetime, .components-datetime__calendar { max-width: 100%; }
	';
	wp_register_style( 'man3-berita-tanggal-admin', false, array(), MAN3_HIJAU_VERSION );
	wp_enqueue_style( 'man3-berita-tanggal-admin' );
	wp_add_inline_style( 'man3-berita-tanggal-admin', $css );

	$js = <<<'JS'
(function () {
  function unlockClassic() {
    var box = document.getElementById('timestampdiv');
    if (!box) return;
    ['aa','mm','jj','hh','mn','ss'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.disabled = false;
      el.readOnly = false;
      el.removeAttribute('aria-disabled');
    });
    var mm = document.getElementById('mm');
    if (mm) {
      Array.prototype.forEach.call(mm.options, function (opt) {
        opt.disabled = false;
        opt.hidden = false;
      });
    }
  }
  function ensureEditOpen() {
    var edit = document.querySelector('#timestamp .edit-timestamp, a.edit-timestamp');
    var div = document.getElementById('timestampdiv');
    if (edit && div && div.style.display === 'none') {
      /* biarkan user yang klik; jangan auto-buka setiap load */
    }
    unlockClassic();
  }
  document.addEventListener('DOMContentLoaded', function () {
    ensureEditOpen();
    document.addEventListener('click', function (e) {
      if (e.target && (e.target.closest('.edit-timestamp') || e.target.closest('#timestamp'))) {
        setTimeout(unlockClassic, 50);
        setTimeout(unlockClassic, 300);
      }
    });
  });
})();
JS;
	wp_register_script( 'man3-berita-tanggal-admin', false, array(), MAN3_HIJAU_VERSION, true );
	wp_enqueue_script( 'man3-berita-tanggal-admin' );
	wp_add_inline_script( 'man3-berita-tanggal-admin', $js );
}
add_action( 'admin_enqueue_scripts', 'man3_berita_admin_date_assets' );

/**
 * Petunjuk singkat di editor Posts.
 */
function man3_berita_date_help() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! $screen || 'post' !== $screen->post_type ) {
		return;
	}
	echo '<div class="notice notice-info is-dismissible"><p>';
	echo esc_html__( 'Tanggal terbit Berita: klik tanggal di panel Publish / Document, lalu pilih hari atau bulan lalu. Tanggal masa lalu tetap tampil di arsip Berita (urut terbaru).', 'man3-hijau-dingin' );
	echo '</p></div>';
}
add_action( 'admin_notices', 'man3_berita_date_help' );
