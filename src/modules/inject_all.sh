set -e
cd /home/claude/exp
python3 inject_pw.py; python3 inject_fv.py; python3 inject_xi.py; python3 inject_base.py; python3 inject_store.py; python3 inject_sync.py; python3 inject_todo.py; python3 inject_deploy.py; python3 inject_nw.py; python3 inject_fp.py; python3 inject_admin.py; python3 inject_slim.py; python3 inject_cyc.py; python3 inject_ty.py; python3 inject_pst.py; python3 inject_ex.py; python3 inject_guard.py; python3 inject_rpdf.py
cd /home/claude/web; python3 build_hc.py; python3 build_sim.py
