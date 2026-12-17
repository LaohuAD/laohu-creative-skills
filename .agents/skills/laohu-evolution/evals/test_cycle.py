"""Run directly or with unittest. Uses only a temporary project."""
import json,os,subprocess,sys,tempfile,unittest
from pathlib import Path
tool=Path(__file__).resolve().parents[1]/'scripts/cycle.py'
class Cycle(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR'))
        self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name).resolve()
        self.script=self.root/'.agents/skills/laohu-evolution/scripts/cycle.py'
        self.script.parent.mkdir(parents=True)
        self.script.write_bytes(tool.read_bytes())
        self.src=self.root/'SKILL.md'
        self.src.write_text('a')
        self.row=dict(id='A-1',goal='test',baseline='SKILL.md',stage='1',next='核对',decision='研究',
                      protected=[],human=[],hypotheses=[],unknown=[],evidence=['SKILL.md'])
    def call(self,v=None,ok=True,name='laohu-test'):
        p=subprocess.run([sys.executable,str(self.script),name]+([] if v is None else ['--record',str(v)]),
                         text=True,input=json.dumps(self.row),capture_output=True)
        self.assertEqual(p.returncode==0,ok,p.stderr)
        return p.stdout
    def test_resume(self):
        self.assertIn('无记录',self.call())
        self.assertFalse((self.root/'.cache').exists())
        self.call(0);self.call(0,False);self.assertEqual(json.loads(self.call())['revision'],1)
        self.call(1);self.assertEqual(json.loads(self.call())['revision'],2)
        self.src.write_text('b');self.call(ok=False)
        self.src.unlink();self.call(ok=False)
    def test_scope(self):
        self.call(0,False,'../bad')
        self.row.update(evidence=['../bad'],baseline='../bad')
        self.call(0,False)
        self.row.update(evidence=['link'],baseline='link')
        (self.root/'link').symlink_to(self.src);self.call(0,False)
    def test_approval(self):
        self.row.update(decision='封存候选')
        self.call(0,False)
    def test_broken(self):
        self.call(0)
        p=self.root/'.cache/validation/iterations/laohu-test/history.jsonl'
        p.write_text('{');self.call(ok=False);self.call(1,False)
        self.assertEqual(p.read_text(),'{')
if __name__=='__main__':unittest.main()
