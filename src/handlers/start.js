import { mainMenu, welcomeText } from '../keyboards/mainMenu.js';

export function registerStartHandler(bot) {
  bot.start(async (ctx) => {
    await ctx.reply(welcomeText, mainMenu);
  });
}
