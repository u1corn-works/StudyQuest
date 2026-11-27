// GitHub Pages へ公開: GITHUB_PAGES=1 でビルドし、dist の中身を gh-pages ブランチに push する
// 使い方: npm run deploy
import { execSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'

const run = (cmd, opts = {}) => execSync(cmd, { stdio: 'inherit', ...opts })
const remote = execSync('git remote get-url origin').toString().trim()

run('npm run build', { env: { ...process.env, GITHUB_PAGES: '1' } })
writeFileSync('dist/.nojekyll', '')
rmSync('dist/.git', { recursive: true, force: true })
const d = { cwd: 'dist' }
run('git init -q -b gh-pages', d)
run('git add -A', d)
run('git commit -q -m "Deploy to GitHub Pages"', d)
run(`git push -f -q ${remote} gh-pages`, d)
rmSync('dist/.git', { recursive: true, force: true })
console.log('公開しました: https://u1corn-works.github.io/StudyQuest/')
