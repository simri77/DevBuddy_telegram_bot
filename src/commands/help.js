export function registerHelpCommand(bot) {
  bot.help(async (ctx) => {
    await ctx.reply(
      `📚 DevBuddy Help

Available commands:

/start - Open the main menu
/help - Show this help message
/about - Learn about DevBuddy

You can also use the buttons in the main menu to explore the bot.

More programming features are coming soon! 🚀`
    );
  });
}
