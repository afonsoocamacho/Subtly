"""The landing page introduces real tasks before API names."""


def build_home(demo, examples, code, card, pages, frameworks):
    highlights = [
        ('menuaim', 'Menus that stay with you', 'Move toward a submenu without accidentally switching to a different panel.', 'blue'),
        ('draftrecovery', 'Less work lost', 'Bring back the approved form fields someone was working on before an interruption.', 'purple'),
        ('loadingindicator', 'Calmer loading states', 'Keep fast requests quiet and make longer waits clear without a flashing spinner.', 'teal'),
        ('undoaction', 'A chance to change your mind', 'Offer a short undo window for a reversible action, such as archiving a task.', 'orange'),
    ]
    hero = '''<section class="home-hero" aria-labelledby="landing-title">
      <div class="hero-copy"><p class="eyebrow">Small JavaScript helpers. Better everyday interactions.</p>
      <h1 id="landing-title">The little things.<br><span>A lot better.</span></h1>
      <p class="hero-description">Menus that don’t close too soon. Forms that remember your work. Feedback that arrives at the right time.</p>
      <p class="hero-detail">Subtly adds thoughtful behavior to the components you already have. Use plain JavaScript or your favorite framework.</p>
      <div class="actions"><a class="btn btn-dark" href="install.html">Start building</a><a class="btn btn-outline-secondary" href="playground.html">Explore the examples</a></div>
      <div class="landing-install" aria-label="npm install command"><span class="install-command">npm install subtly</span><button class="btn btn-sm btn-light" type="button" data-copy-install aria-label="Copy npm install command">Copy</button></div>
      <div class="hero-facts"><span>29 focused helpers</span><span>No required framework</span><span>Native ES modules</span></div></div>
      <div class="hero-example"><div class="example-intro"><span class="eyebrow">A small detail, in action</span><h2>Errors when they’re helpful.</h2><p>Try an incomplete email, then leave the field. Correct it and watch the error clear.</p></div>'''
    hero += demo('fieldValidation', examples['fieldValidation'][1], compact=True)
    hero += '''<p class="hero-example-caption"><code>fieldValidation()</code> validates after interaction, then again while correcting.</p></div></section>'''
    body = hero + '''<section class="landing-section" id="why-subtly"><div class="section-heading"><p class="eyebrow">What it does</p><h2>Better behavior.<br>Still your interface.</h2><p>Choose a specific interaction to improve. Subtly handles its timing and state, while your application stays in control of rendering and styling.</p></div><div class="benefit-grid">'''
    for slug, title, description, color in highlights:
        body += f'<a class="benefit-item color-{color}" href="api-{slug}.html"><span class="benefit-mark" aria-hidden="true"></span><h3>{title}</h3><p>{description}</p><span class="text-link">See the example</span></a>'
    body += '''</div></section><section class="landing-section home-experiments" id="experience"><div class="section-heading"><p class="eyebrow">Try it yourself</p><h2>See the difference.<br>Then use the code.</h2><p>These examples run the actual library. Requests and saves are simulated locally, so you can experiment freely.</p></div><div class="experiment-list">'''
    for name, title, description in [
        ('debounce', 'Search after a pause', 'Keep the input immediate. Wait for a pause before doing the work.'),
        ('undoAction', 'Give mistakes an undo', 'Archive a task, then bring it back before the action is confirmed.'),
        ('menuAim', 'Keep the right submenu open', 'Move diagonally toward the panel. Click and keyboard work immediately.'),
    ]:
        markup = examples[name][1].replace('href="#example"', 'href="#experience"')
        body += f'<article class="home-experiment"><div><code>{name}()</code><h3>{title}</h3><p>{description}</p><a class="text-link" href="api-{name.lower()}.html">Implementation guide</a></div><div>{demo(name,markup)}</div></article>'
    body += '''</div></section><section class="landing-section" id="primitives"><div class="section-heading"><p class="eyebrow">Find your starting point</p><h2>What would you like<br>to make easier?</h2><p>Browse by the problem you want to solve. Each helper has a working example, setup code, lifecycle notes and accessibility guidance.</p></div><div class="cards home-primitives">'''
    for index, slug in enumerate(['api-hoverintent', 'api-fieldvalidation', 'api-optimistic', 'api-loadingindicator', 'api-rovingfocus', 'api-interruptiblemotion']):
        body += card(slug, pages[slug], index + 1)
    body += '''</div><a class="btn btn-outline-secondary" href="catalogue.html">Browse all 29 helpers</a></section><section class="landing-section getting-started"><div class="section-heading"><p class="eyebrow">From example to implementation</p><h2>A small addition<br>to your existing project.</h2></div><div class="start-steps"><article><span class="step-label">Install</span><h3>Add the package</h3><p>Install from npm. The UI library used on this website is a docs dependency and is not included in Subtly.</p>'''
    body += code('npm install subtly', 'bash')
    body += '''</article><article><span class="step-label">Connect</span><h3>Choose one helper</h3><p>Import a utility directly or use data attributes for the six built-in HTML behaviors.</p>'''
    body += code("import { debounce } from 'subtly';\n\nconst search = debounce(findArticles, 300);\ninput.addEventListener('input', event => {\n  search(event.target.value);\n});\n\n// When this component is removed:\nsearch.cancel();")
    body += '''</article><article><span class="step-label">Make it yours</span><h3>Use your component lifecycle</h3><p>Initialize after the elements exist. Call the helper’s cleanup when the component unmounts. The framework guides show where both belong.</p><a class="text-link" href="install.html">Read the installation guide</a></article></div></section><section class="landing-section" id="frameworks"><div class="section-heading"><p class="eyebrow">Your stack is welcome</p><h2>Familiar tools.<br>One small library.</h2><p>Plain HTML, React, Laravel, Vue and more. Start with the guide for the framework you already use.</p></div><div class="framework-grid">'''
    for key, (title, description, *_rest) in frameworks.items():
        body += f'<a href="guide-{key}.html"><strong>{title}</strong><span>{description}</span></a>'
    body += '''</div></section><section class="landing-section code-section"><div class="section-heading"><p class="eyebrow">HTML, when that is enough</p><h2>Declare the behavior.<br>Keep your own styling.</h2><p>Use data attributes for common behavior and explicit JavaScript when your application needs control.</p></div>'''
    body += code('<div data-ix="hover-intent" data-ix-hover-delay="150">\n  <button type="button">Preview</button>\n</div>', 'html')
    body += '''<p class="implementation-note">Start <code>createInteractions()</code> once, then handle the emitted events in your component. Subtly does not render the preview for you.</p><a class="text-link" href="html-api.html">Explore the HTML API</a></section>'''
    return body
