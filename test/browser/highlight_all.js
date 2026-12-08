'use strict';

const { defaultCase, buildFakeDOM } = require('./test_case');

async function waitForDOMContentLoaded(document) {
  if (document.readyState === 'loading') {
    await new Promise(resolve => {
      document.addEventListener('DOMContentLoaded', resolve, { once: true });
    });
  }
}

describe('highlightAll', function() {
  it('highlights the whole document by default', async function() {
    await buildFakeDOM.bind(this)(defaultCase);
    await waitForDOMContentLoaded(this.block.ownerDocument);

    this.hljs.highlightAll();

    this.block.classList.contains('hljs').should.equal(true);
  });

  it('limits highlighting to a supplied element', async function() {
    await buildFakeDOM.bind(this)(defaultCase);
    const document = this.block.ownerDocument;
    await waitForDOMContentLoaded(document);

    const root = document.createElement('section');
    root.innerHTML = '<pre><code class="language-javascript">const scoped = true;</code></pre>';
    const outside = document.createElement('pre');
    outside.innerHTML = '<code class="language-javascript">const outside = true;</code>';
    document.body.append(root, outside);

    this.hljs.highlightAll({ root });

    root.querySelector('code').classList.contains('hljs').should.equal(true);
    outside.querySelector('code').classList.contains('hljs').should.equal(false);
    this.block.classList.contains('hljs').should.equal(false);
  });

  it('supports a ShadowRoot as the highlighting root', async function() {
    await buildFakeDOM.bind(this)(defaultCase);
    const document = this.block.ownerDocument;
    await waitForDOMContentLoaded(document);

    const host = document.createElement('div');
    document.body.appendChild(host);
    const shadowRoot = host.attachShadow({ mode: 'open' });
    shadowRoot.innerHTML = '<pre><code class="language-javascript">const scoped = true;</code></pre>';

    this.hljs.highlightAll({ root: shadowRoot });

    shadowRoot.querySelector('code').classList.contains('hljs').should.equal(true);
    this.block.classList.contains('hljs').should.equal(false);
  });

  it('applies the configured cssSelector within the supplied root', async function() {
    await buildFakeDOM.bind(this)(defaultCase);
    const document = this.block.ownerDocument;
    await waitForDOMContentLoaded(document);

    const root = document.createElement('section');
    root.innerHTML = '<pre><code class="language-javascript to-highlight">const selected = true;</code><code class="language-javascript">const ignored = true;</code></pre>';
    document.body.appendChild(root);
    this.hljs.configure({ cssSelector: '.to-highlight' });

    this.hljs.highlightAll({ root });

    root.querySelector('.to-highlight').classList.contains('hljs').should.equal(true);
    root.querySelector('.language-javascript:not(.to-highlight)').classList.contains('hljs').should.equal(false);
  });

  it('retains every root requested before DOMContentLoaded', async function() {
    const html = `
      <section id="first"><pre><code class="language-javascript">const first = true;</code></pre></section>
      <section id="second"><pre><code class="language-javascript">const second = true;</code></pre></section>
      <script>
        window.hljs.highlightAll({ root: document.getElementById('first') });
        window.hljs.highlightAll({ root: document.getElementById('second') });
      </script>
    `;
    await buildFakeDOM.bind(this)({ html });
    await waitForDOMContentLoaded(this.block.ownerDocument);

    this.block.ownerDocument.querySelectorAll('section code').forEach(block => {
      block.classList.contains('hljs').should.equal(true);
    });
  });
});
