"""Joins src/*.js into one script (game.js) and puts it into src/shell.html to make gridlock.html.

The order below IS the architecture: every file shares one global scope, so a file can use anything from the files
above it, and later files change earlier behaviour by wrapping functions. Add new files at the end (or use
`python3 tools/dev.py new NAME "Title"`). See wiki/dev/Architecture.md.
"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = ROOT / 'src'
ORDER = [
    # Foundations: utilities, audio, world generation, entities, combat, play logic, rendering, HUD layout, input
    'a_core.js', 'a_audio.js', 'b_world.js', 'c_ent.js', 'd_game.js', 'e_play.js',
    'f_render.js', 'f_hud.js', 'g_input.js',
    # First big systems: lighting, countryside, inventory, AI, vehicles, map, life sim, law, heists, interiors
    'i_ext.js', 'j_rural.js', 'k_inv.js', 'l_more.js', 'm_ai.js', 'n_veh.js',
    'o_map.js', 'p_world.js', 'q_life.js', 'r_combat.js', 's_farm.js', 't_law.js',
    'v_city.js', 'w_heist.js', 'x_sound.js', 'z_interior.js', 'za_park.js', 'y_land.js',
    'zc_stealth.js', 'zb_casino.js', 'zd_aim.js', 'zf_drugs.js', 'zg_water.js', 'zh_inside.js',
    'zi_perf.js', 'zj_market.js', 'zk_factory.js', 'zl_moto.js', 'zm_icons.js', 'zo_law.js',
    'zp_parts.js', 'zq_mkt2.js', 'zr_shops.js', 'zs_nav.js', 'zt_gunws.js', 'zu_garage2.js',
    'zv_npclaw.js', 'zw_hotwire.js', 'zx_mods.js', 'zy_partsmkt.js',
    # Later features, each in its own file, mostly wrapping what came before
    'zz_return.js', 'zz_cond.js', 'zz_meet.js', 'zz_slots.js', 'zz_ins.js', 'zz_exh.js',
    'zz_econ.js', 'zz_ui.js', 'zz_inspect.js', 'zz_gbld.js', 'zz_groom.js', 'zz_fleet.js',
    'zz_drugs2.js', 'zz_econ2.js', 'zz_love.js', 'zz_inside2.js', 'zz_online.js', 'zz_beater.js',
    'zz_cars.js', 'zz_race2.js', 'zz_cook.js', 'zz_yard.js', 'zz_grid.js', 'zz_icons2.js',
    'zz_parts3.js', 'zz_guns2.js', 'zz_air.js', 'zz_estate.js', 'zz_far.js', 'zz_golf.js',
    'zz_deals.js', 'zz_casino2.js', 'zz_booze.js', 'zz_cars2.js', 'zz_exh2.js', 'zz_polish.js',
    'zz_unify.js', 'zz_wmicons.js', 'zz_shopui.js', 'zz_config.js', 'zz_guns3.js', 'zz_guns4.js',
    'zz_law2.js', 'zz_guns5.js', 'zz_gunart.js', 'zz_shop2.js', 'zz_slowfix.js', 'zz_slots2.js',
    'zz_keepgear.js', 'zz_pets.js', 'zz_base2.js', 'zz_bribe.js', 'zz_ram.js', 'zz_faction.js',
    'zz_heat2.js', 'zz_witness.js', 'zz_stealth2.js', 'zz_dev.js', 'zz_devui.js', 'zz_tech.js',
    'zz_hack.js', 'zz_fix195.js', 'zz_balance196.js', 'zz_fix197.js', 'zz_skills.js', 'zz_menus.js',
    # Menus, the frame loop and boot(): boot() runs as soon as this file loads
    'h_net_ui.js',
    # Multiplayer layers and the newest rules: their top-level code runs after boot(), before the first frame
    'zz_lan3.js', 'zz_world.js', 'zz_share.js', 'zz_simple.js', 'zz_pace.js', 'zz_tut.js',
]
if __name__ == '__main__':
    js = '\n'.join((src / f).read_text() for f in ORDER)
    (ROOT / 'game.js').write_text(js)
    html = (src / 'shell.html').read_text().replace('/*__JS__*/', js)
    (ROOT / 'gridlock.html').write_text(html)
    print(len(html), 'bytes')
