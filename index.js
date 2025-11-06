require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const PREFIX = process.env.PREFIX || '!';
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot) return;
    if (!message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'giveaway') {
      const time = parseInt(args[0], 10);
      const prize = args.slice(1).join(' ');
      if (!time || !prize) return message.reply(`Usage: ${PREFIX}giveaway <time_in_seconds> <prize>`);

      const embed = new EmbedBuilder()
        .setTitle('🎉 Giveaway! 🎉')
        .setDescription(`Prize: **${prize}**\nReact with 🎉 to enter!\nTime: ${time} seconds`)
        .setTimestamp()
        .setColor(0x2ECC71);

      const giveawayMessage = await message.channel.send({ embeds: [embed] });
      await giveawayMessage.react('🎉');

      setTimeout(async () => {
        try {
          const reactions = await giveawayMessage.reactions.fetch();
          const reaction = reactions.get('🎉');
          if (!reaction) return message.channel.send('No one entered the giveaway 😢');

          const users = await reaction.users.fetch();
          const entries = users.filter(u => !u.bot);
          if (entries.size === 0) return message.channel.send('No one entered the giveaway 😢');

          const winner = entries.random();
          message.channel.send(`🎉 Congratulations <@${winner.id}>! You won **${prize}**!`);
        } catch (err) {
          console.error('Error while ending giveaway:', err);
          message.channel.send('Something went wrong when picking a winner.');
        }
      }, time * 1000);
    }
  } catch (err) {
    console.error('Message handler error:', err);
  }
});

client.login(process.env.TOKEN);
