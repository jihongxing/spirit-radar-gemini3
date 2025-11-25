/**
 * ESLint代码质量检查配置
 * ESLint Code Quality Check Configuration
 * 
 * 严格的代码质量规则，用于代码审查
 * Strict code quality rules for code review
 */

module.exports = {
  extends: [
    './.eslintrc.js', // 继承基础配置
  ],
  
  // 额外的质量检查规则 (Additional quality check rules)
  rules: {
    // 复杂度控制 (Complexity control)
    'complexity': ['error', { max: 15 }], // 圈复杂度不超过15
    'max-depth': ['error', 4], // 最大嵌套深度4层
    'max-lines': ['error', { max: 500, skipBlankLines: true, skipComments: true }], // 文件最大500行
    'max-lines-per-function': ['error', { max: 100, skipBlankLines: true, skipComments: true }], // 函数最大100行
    'max-nested-callbacks': ['error', 3], // 最大回调嵌套3层
    'max-params': ['error', 5], // 函数参数最多5个
    'max-statements': ['error', 30], // 函数语句最多30条
    
    // 代码风格 (Code style)
    'consistent-return': 'error', // 一致的返回语句
    'curly': ['error', 'all'], // 强制使用花括号
    'default-case': 'error', // switch语句必须有default
    'eqeqeq': ['error', 'always'], // 强制使用 ===
    'no-alert': 'error', // 禁止使用alert
    'no-console': ['warn', { allow: ['warn', 'error'] }], // 限制console使用
    'no-debugger': 'error', // 禁止使用debugger
    'no-duplicate-imports': 'error', // 禁止重复导入
    'no-else-return': 'error', // 禁止不必要的else
    'no-empty-function': 'error', // 禁止空函数
    'no-eval': 'error', // 禁止使用eval
    'no-implicit-coercion': 'error', // 禁止隐式类型转换
    'no-magic-numbers': ['warn', { ignore: [0, 1, -1], ignoreArrayIndexes: true }], // 禁止魔法数字
    'no-multi-spaces': 'error', // 禁止多余空格
    'no-nested-ternary': 'error', // 禁止嵌套三元运算符
    'no-param-reassign': 'error', // 禁止修改参数
    'no-return-await': 'error', // 禁止不必要的return await
    'no-shadow': 'error', // 禁止变量声明覆盖
    'no-throw-literal': 'error', // 禁止抛出字面量错误
    'no-unneeded-ternary': 'error', // 禁止不必要的三元运算符
    'no-unused-expressions': 'error', // 禁止未使用的表达式
    'no-use-before-define': 'error', // 禁止在定义前使用
    'no-useless-concat': 'error', // 禁止不必要的字符串拼接
    'no-useless-return': 'error', // 禁止不必要的return
    'no-var': 'error', // 禁止使用var
    'prefer-arrow-callback': 'error', // 优先使用箭头函数作为回调
    'prefer-const': 'error', // 优先使用const
    'prefer-destructuring': ['error', { object: true, array: false }], // 优先使用解构
    'prefer-rest-params': 'error', // 优先使用剩余参数
    'prefer-spread': 'error', // 优先使用展开运算符
    'prefer-template': 'error', // 优先使用模板字符串
    'require-await': 'error', // async函数必须有await
    'yoda': 'error', // 禁止Yoda条件
    
    // TypeScript特定规则 (TypeScript specific rules)
    '@typescript-eslint/explicit-function-return-type': 'error', // 强制函数返回类型
    '@typescript-eslint/explicit-module-boundary-types': 'error', // 强制模块边界类型
    '@typescript-eslint/no-explicit-any': 'error', // 禁止使用any
    '@typescript-eslint/no-unused-vars': 'error', // 禁止未使用的变量
    '@typescript-eslint/no-non-null-assertion': 'error', // 禁止非空断言
    '@typescript-eslint/prefer-nullish-coalescing': 'error', // 优先使用??
    '@typescript-eslint/prefer-optional-chain': 'error', // 优先使用可选链
    '@typescript-eslint/strict-boolean-expressions': 'error', // 严格的布尔表达式
    
    // 注释规则 (Comment rules)
    'require-jsdoc': ['warn', {
      require: {
        FunctionDeclaration: true,
        MethodDefinition: true,
        ClassDeclaration: true,
      },
    }],
    'valid-jsdoc': ['warn', {
      requireReturn: false,
      requireParamDescription: true,
      requireReturnDescription: true,
    }],
  },
  
  // 忽略文件 (Ignore files)
  ignorePatterns: [
    'node_modules/',
    'dist/',
    'build/',
    'coverage/',
    '*.spec.ts',
    '*.e2e-spec.ts',
    'prisma/migrations/',
  ],
};
