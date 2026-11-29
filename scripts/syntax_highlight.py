"""Render static, escaped syntax tokens without changing copied source text."""
import html
from pygments.lexers import get_lexer_by_name
from pygments.token import Comment, Keyword, Name, String, Text
from pygments.util import ClassNotFound

LANGUAGES = {'js': 'javascript', 'ts': 'typescript', 'shell': 'bash'}


def render_source(source, language='js'):
    language = LANGUAGES.get(language, language)
    # Framework recipes can include JSX after their JavaScript imports.
    if language == 'javascript' and ('return <' in source or 'return (' in source and '</' in source):
        language = 'jsx'
    try:
        tokens = list(get_lexer_by_name(language).get_tokens_unprocessed(source))
    except ClassNotFound:
        return html.escape(source)
    result = []
    cursor = 0
    for index, (offset, token, value) in enumerate(tokens):
        result.append(html.escape(source[cursor:offset]))
        kind = None
        if token in Comment:
            kind = 'comment'
        elif token in String and token not in String.Interpol:
            kind = 'string'
        elif token in Keyword:
            kind = 'declaration' if token in Keyword.Type or token in Keyword.Constant or value in {'const', 'let', 'var', 'function', 'class', 'interface', 'type', 'enum', 'declare', 'public', 'private', 'readonly', 'true', 'false', 'null', 'undefined'} else 'keyword'
        elif token in Name.Function or token in Name.Tag:
            kind = 'function'
        elif token in Name.Attribute:
            kind = 'declaration'
        elif token in Name and language in {'javascript', 'typescript', 'jsx', 'tsx'}:
            following = next((v for _, t, v in tokens[index + 1:] if v.strip() and t not in Comment), '')
            if following == '(':
                kind = 'function'
        escaped = html.escape(value)
        result.append(f'<span class="tok-{kind}">{escaped}</span>' if kind else escaped)
        cursor = offset + len(value)
    result.append(html.escape(source[cursor:]))
    return ''.join(result)
