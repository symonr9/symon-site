import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = fileURLToPath(new URL("..", import.meta.url));
const hexColor = /#[\da-f]+\b/gi;
const pixelUtility = /(?:^|\s)[^\s]+-\[[^\]\s]*\d+(?:\.\d+)?px[^\]\s]*\]/i;
const componentFile = /\.[jt]sx?$/i;

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : entry.isFile() ? [path] : [];
  });
}

function readComponent(path) {
  return ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
}

function hasExport(node) {
  return node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword);
}

function exportsMetadata(file) {
  return file.statements.some((statement) => {
    if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      return statement.exportClause.elements.some((item) => ["generateMetadata", "metadata"].includes(item.name.text));
    }
    if (!hasExport(statement)) return false;
    if (ts.isFunctionDeclaration(statement)) return statement.name?.text === "generateMetadata";
    return ts.isVariableStatement(statement) && statement.declarationList.declarations.some((item) =>
      ts.isIdentifier(item.name) && ["generateMetadata", "metadata"].includes(item.name.text),
    );
  });
}

function isClientComponent(file) {
  for (const statement of file.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) break;
    if (statement.expression.text === "use client") return true;
  }
  return false;
}

function reportLocation(file, node, root) {
  const { line } = file.getLineAndCharacterOfPosition(node.getStart(file));
  return `${relative(root, file.fileName)}:${line + 1}`;
}

export function checkDesign(root, paths) {
  const errors = [];
  const files = paths ?? walk(join(root, "app"));
  for (const name of files) {
    const path = resolve(root, name);
    const local = relative(root, path).replaceAll("\\", "/");
    if (!local.startsWith("app/") || !componentFile.test(path) || !existsSync(path)) continue;
    const file = readComponent(path);
    if (/(?:^|\/)(?:page|layout)\.[jt]sx?$/.test(local) && isClientComponent(file)) {
      errors.push(`${local}: keep page and layout files as Server Components`);
    }
    visit(file);

    function visit(node) {
      if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) {
        const attribute = ts.isJsxExpression(node.parent) ? node.parent.parent : node.parent;
        const isLink = ts.isJsxAttribute(attribute) && attribute.name.getText(file) === "href";
        const value = ts.isTemplateExpression(node) ? node.getText(file) : node.text;
        if (!isLink && !value.startsWith("https://")) {
          const usesHex = [...value.matchAll(hexColor)].some((match) => [4, 5, 7, 9].includes(match[0].length));
          if (usesHex || pixelUtility.test(value)) {
            errors.push(`${reportLocation(file, node, root)}: use the design tokens and spacing scale`);
          }
        }
      }
      ts.forEachChild(node, visit);
    }
  }
  return errors;
}

function routeExpression(file, appDirectory) {
  const segments = relative(appDirectory, file).split(/[\\/]/).slice(0, -1).filter((part) => !part.startsWith("("));
  return new RegExp(`^/${segments.map((part) => {
    if (part.startsWith("[[...")) return ".*";
    if (part.startsWith("[...")) return ".+";
    if (part.startsWith("[")) return "[^/]+";
    return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }).join("/")}/?$`);
}

export function checkRoutes(root) {
  const errors = [];
  const app = join(root, "app");
  const files = walk(app).filter((file) => componentFile.test(file));
  const pages = files.filter((file) => /[/\\]page\.[jt]sx?$/.test(file));
  const routes = files
    .filter((file) => /[/\\](?:page|route)\.[jt]sx?$/.test(file))
    .map((file) => routeExpression(file, app));
  for (const path of files) {
    const file = readComponent(path);
    if (pages.includes(path) && !exportsMetadata(file)) {
      errors.push(`${relative(root, path)}: add route metadata`);
    }
    visit(file);

    function visit(node) {
      if (ts.isJsxAttribute(node) && node.name.getText(file) === "href") {
        const initializer = node.initializer;
        const value = initializer && (ts.isJsxExpression(initializer) ? initializer.expression : initializer);
        if (value && ts.isStringLiteralLike(value) && value.text.startsWith("/") && !value.text.startsWith("//")) {
          const pathname = value.text.split(/[?#]/, 1)[0];
          const publicFile = join(root, "public", pathname.slice(1));
          if (!routes.some((route) => route.test(pathname)) && !existsSync(publicFile)) {
            errors.push(`${reportLocation(file, node, root)}: internal route does not exist (${value.text})`);
          }
        }
      }
      ts.forEachChild(node, visit);
    }
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [check, ...paths] = process.argv.slice(2);
  if (check !== "design" && check !== "routes") {
    console.error("Usage: node tooling/check.mjs design|routes [changed files]");
    process.exit(2);
  }
  const errors = check === "design" ? checkDesign(here, paths.length ? paths : undefined) : checkRoutes(here);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  }
}
