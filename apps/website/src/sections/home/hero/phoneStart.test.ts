import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {parse} from '@babel/parser';
import type * as t from '@babel/types';
import {parseCssModule, type Rule} from '../../../lib/cssOrder/cssRules.ts';
import {walk} from '../../../lib/cssOrder/sources.ts';

const HERE = import.meta.dirname;
const tsx = (file: string) => parse(fs.readFileSync(file, 'utf8'), {sourceType: 'module', plugins: ['typescript', 'jsx']});
const display = (rules: Rule[], cls: string, media: string) =>
  rules.find((r) => r.classes.includes(cls) && r.media === media && r.declarations.has('display'))?.declarations.get('display');

/** The `media` of the rule that leaves the install block out on a phone. */
function installHiddenAt(): string {
  const rule = parseCssModule(path.join(HERE, 'install/InstallPanel.module.css')).rules
    .find((r) => r.selector === '.install' && r.media && r.declarations.get('display') === 'none');
  assert.ok(rule, 'the install block is hidden on a phone');
  return rule.media;
}

/** The class on the element around a `<Button href={GET_STARTED}>` in HeroText, or null. */
function getStartedWrapperClass(): string | null {
  const ast = tsx(path.join(HERE, 'HeroText.tsx'));
  const imported = ast.program.body.some((s) => s.type === 'ImportDeclaration' && s.source.value.endsWith('/lib/useMobileGetStarted')
    && s.specifiers.some((x) => x.local.name === 'GET_STARTED'));
  if (!imported) return null;
  const attr = (el: t.JSXElement, name: string) => el.openingElement.attributes.find((a): a is t.JSXAttribute => a.type === 'JSXAttribute' && a.name.name === name);
  let found: string | null = null;
  walk(ast, (n) => {
    if (n.type !== 'JSXElement') return;
    const linksOn = n.children.some((c) => c.type === 'JSXElement' && (c.openingElement.name as t.JSXIdentifier).name === 'Button'
      && attr(c, 'href')?.value?.type === 'JSXExpressionContainer'
      && (attr(c, 'href')!.value as t.JSXExpressionContainer).expression.type === 'Identifier'
      && ((attr(c, 'href')!.value as t.JSXExpressionContainer).expression as t.Identifier).name === 'GET_STARTED');
    const cls = attr(n, 'className')?.value;
    if (linksOn && cls?.type === 'JSXExpressionContainer' && cls.expression.type === 'MemberExpression' && cls.expression.property.type === 'Identifier') {
      found = cls.expression.property.name;
    }
  });
  return found;
}

/** The value of `GET_STARTED` in useMobileGetStarted.ts (read from the source: the module needs Docusaurus' router to load). */
function getStartedPath(): string | undefined {
  let value: string | undefined;
  walk(tsx(path.join(HERE, '../../../lib/useMobileGetStarted.ts')), (n) => {
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.id.name === 'GET_STARTED' && n.init?.type === 'StringLiteral') value = n.init.value;
  });
  return value;
}

test('where the hero leaves the install block out (a phone), it shows a button to /get-started in its place, and only there', () => {
  assert.equal(getStartedPath(), '/get-started/');
  const phone = installHiddenAt();
  const cls = getStartedWrapperClass();
  assert.ok(cls, 'HeroText renders a <Button href={GET_STARTED}> inside an element with a class of its own');
  const rules = parseCssModule(path.join(HERE, 'HeroText.module.css')).rules;
  assert.equal(display(rules, cls, ''), 'none', 'hidden above the phone width, where the install block shows');
  assert.ok(['flex', 'block', 'grid'].includes(display(rules, cls, phone) ?? ''), `shown at ${phone}`);
});
