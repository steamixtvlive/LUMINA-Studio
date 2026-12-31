import globals from 'globals'
export default [{files:['src/**/*.js'],languageOptions:{globals:globals.browser},rules:{'no-undef':'error','no-unreachable':'error','no-dupe-keys':'error','no-constant-condition':'error','no-unused-vars':['error',{args:'none'}]}}]
