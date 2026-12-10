export function registerAboutCommand(bot) {
  bot.command('about', async (ctx) => {
    await ctx.reply(
      `🤖 About DevBuddy

DevBuddy is a programming companion designed to help developers improve their coding knowledge through:

🧠 Programming quizzes
🎯 Daily coding challenges
📊 Learning progress
🏆 Friendly competition
💡 Programming tips

Our goal is to make learning programming consistent, practical, and enjoyable.

Keep learning. Keep building. 🚀`
    );
  });
}
