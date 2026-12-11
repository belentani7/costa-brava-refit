<?php
/**
 * Plugin Name: Costa Brava Booking Links
 * Description: Botones de reserva configurables por marca y experiencia. Sin pagos ni scripts remotos.
 * Version: 1.1.0
 * Requires PHP: 7.4
 */
if (!defined('ABSPATH')) exit;
function cb_booking_keys(): array {return ['catamaran_shared','catamaran_private','catamaran_family','despedidas_party','despedidas_birthday','despedidas_group'];}
function cb_booking_sanitize($input): array {
  $old = get_option('cb_booking_links', []); $old = is_array($old) ? $old : []; $out = [];
  if (!is_array($input)) { add_settings_error('cb_booking_links','invalid_input','Configuración no válida'); return $old; }
  foreach(cb_booking_keys() as $key){
    $raw = isset($input[$key]) && is_string($input[$key]) ? trim($input[$key]) : '';
    if($raw===''){ $out[$key]=''; continue; }
    $url=esc_url_raw($raw,['https']);$p=wp_parse_url($url);
    if(!$url || !is_array($p) || ($p['scheme']??'')!=='https' || empty($p['host']) || isset($p['user']) || isset($p['pass'])){
      add_settings_error('cb_booking_links','invalid_'.$key,'URL HTTPS no válida: '.$key);$out[$key]=$old[$key]??'';continue;
    }
    $out[$key]=$url;
  }return $out;
}
add_action('admin_init',function(){register_setting('cb_booking_group','cb_booking_links',['type'=>'array','sanitize_callback'=>'cb_booking_sanitize','default'=>[]]);});
add_action('admin_menu',function(){add_options_page('Costa Brava Reservas','Costa Brava Reservas','manage_options','cb-booking','cb_booking_page');});
function cb_booking_page(): void {
 if(!current_user_can('manage_options'))return;$v=get_option('cb_booking_links',[]);
 echo '<div class="wrap"><h1>Costa Brava · enlaces de reservas</h1><p>Introduce exclusivamente enlaces autorizados por el proveedor. En blanco = botón desactivado. No se tramitan reservas aquí.</p><form method="post" action="options.php">';settings_fields('cb_booking_group');settings_errors('cb_booking_links');echo '<table class="form-table">';
 foreach(cb_booking_keys() as $key){printf('<tr><th><label for="%1$s">%1$s</label></th><td><input class="regular-text" type="url" id="%1$s" name="cb_booking_links[%1$s]" value="%2$s" placeholder="https://…" /></td></tr>',esc_attr($key),esc_attr($v[$key]??''));}echo '</table>';submit_button();echo '</form><p>Shortcode: <code>[cb_booking service="catamaran_shared" label="Reservar"]</code></p></div>';
}
add_shortcode('cb_booking',function($atts){$a=shortcode_atts(['service'=>'catamaran_shared','label'=>'Consultar disponibilidad'],$atts,'cb_booking');if(!in_array($a['service'],cb_booking_keys(),true))return '';$v=get_option('cb_booking_links',[]);$url=esc_url($v[$a['service']]??'',['https']);if(!$url)return '';return '<a class="cb-booking-link" href="'.$url.'" target="_blank" rel="noopener noreferrer">'.esc_html($a['label']).'</a>';});
