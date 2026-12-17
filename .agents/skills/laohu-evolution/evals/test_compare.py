"""The deck is untrusted display data. A reply never authorizes a write."""
import sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import compare

class Feedback(unittest.TestCase):
    def setUp(self):
        self.deck={'title':'Review','groups':[{'ask':'one','variants':['alpha','beta']},{'ask':'two','variants':['x','y','z']}]}
        self.response={'deck':compare.validate(self.deck),'choices':[{'pick':'B','note':'只留半句'},{'pick':'另写','note':'我的版本'}]}
    def test_roundtrip(self):
        r=compare.resolve(self.deck,self.response)
        self.assertEqual(r['answers'][0]['chosen'],'beta')
        self.assertIsNone(r['answers'][1]['chosen'])
        self.assertEqual(r['answers'][1]['reader_text'],'我的版本')
        self.assertNotIn('approval',r)
        self.assertNotIn('human',r)
    def test_reject(self):
        for k in ['都退','跳过']:
            self.response['choices'][0]['pick']=k
            self.assertIsNone(compare.resolve(self.deck,self.response)['answers'][0]['chosen'])
        self.response['choices'][0]['pick']='C'
        with self.assertRaises(ValueError):compare.resolve(self.deck,self.response)
        self.response['choices'][0]['pick']='A'
        self.response['choices'][1]['note']=''
        with self.assertRaises(ValueError):compare.resolve(self.deck,self.response)
        self.response['choices'].pop()
        with self.assertRaises(ValueError):compare.resolve(self.deck,self.response)
    def test_stale(self):
        self.deck['groups'][0]['variants'].reverse()
        with self.assertRaises(ValueError):compare.resolve(self.deck,self.response)
    def test_text(self):
        self.deck['intro']='</script><i>'
        self.assertNotIn(self.deck['intro'],compare.render(self.deck))
        self.deck['groups'][0]['variants']=['a','a ']
        with self.assertRaises(ValueError):compare.validate(self.deck)
if __name__=='__main__':unittest.main()
