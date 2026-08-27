import { stripHtml } from '../src/utils/stripHtml';

describe('stripHtml', () => {
  it('retourne une chaîne vide si le contenu est absent', () => {
    expect(stripHtml(null)).toBe('');
    expect(stripHtml(undefined)).toBe('');
    expect(stripHtml('')).toBe('');
  });

  it('supprime les balises HTML et décode les entités courantes', () => {
    const html =
      '<p>React&nbsp;&amp;&nbsp;Native &lt;expo&gt; &#39;test&#39; &quot;ok&quot;</p>';

    expect(stripHtml(html)).toBe("React & Native <expo> 'test' \"ok\"");
  });

  it('réduit les espaces multiples et trim le résultat', () => {
    expect(stripHtml('  <div>Hello</div>   <span>World</span>  ')).toBe(
      'Hello World',
    );
  });
});
