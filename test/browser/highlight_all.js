'use strict';

const { buildFakeDOM, defaultCase } = require('./test_case');

describe('highlightAll', function() {
  it('should highlight all matching blocks in the document by default', async function() {
    const html = `
      <pre><code class="language-javascript">var first = true;</code></pre>
      <pre><code class="language-javascript">var second = true;</code></pre>
    `;
    await buildFakeDOM.bind(this, { html })();

    const second = this.block.parentNode.nextElementSibling.querySelector('code');
    this.hljs.highlightAll();

    this.block.dataset.highlighted.should.equal('yes');
    second.dataset.highlighted.should.equal('yes');
  });

  it('should scope highlighting to the given root and keep using cssSelector', async function() {
    const html = `
      <div id="root">
        <pre><code class="language-javascript highlight-me">var inside = true;</code></pre>
        <pre><code class="language-javascript">var notSelected = true;</code></pre>
      </div>
      <pre><code class="language-javascript highlight-me">var outside = true;</code></pre>
    `;
    await buildFakeDOM.bind(this, { html })();

    const root = this.block.parentNode.parentNode;
    const notSelected = root.querySelector('code:not(.highlight-me)');
    const outside = root.nextElementSibling.querySelector('code');

    this.hljs.configure({ cssSelector: 'code.highlight-me' });
    this.hljs.highlightAll({ root });

    this.block.dataset.highlighted.should.equal('yes');
    notSelected.hasAttribute('data-highlighted').should.equal(false);
    outside.hasAttribute('data-highlighted').should.equal(false);
  });

  it('should highlight blocks inside a ShadowRoot', async function() {
    await buildFakeDOM.bind(this, defaultCase)();

    const document = this.block.ownerDocument;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const shadowRoot = host.attachShadow({ mode: 'open' });
    shadowRoot.innerHTML = '<pre><code class="language-javascript">var shadow = true;</code></pre>';

    this.hljs.highlightAll({ root: shadowRoot });

    shadowRoot.querySelector('code').dataset.highlighted.should.equal('yes');
  });

  it('should process non-document roots immediately while the document is loading', async function() {
    await buildFakeDOM.bind(this, defaultCase)();

    const document = this.block.ownerDocument;
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      value: 'loading'
    });

    this.hljs.highlightAll({ root: document.body });

    this.block.dataset.highlighted.should.equal('yes');
  });

  it('should defer document highlighting until DOMContentLoaded', async function() {
    await buildFakeDOM.bind(this, defaultCase)();

    const document = this.block.ownerDocument;
    const window = document.defaultView;
    let readyState = 'loading';
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => readyState
    });

    this.hljs.highlightAll();
    this.block.hasAttribute('data-highlighted').should.equal(false);

    readyState = 'interactive';
    window.dispatchEvent(new window.Event('DOMContentLoaded'));

    this.block.dataset.highlighted.should.equal('yes');
  });
});
