const { 
  Client, 
  GatewayIntentBits, 
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  Events,
  PermissionsBitField
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

/* ===========================
   BURAYI DOLDUR (SADECE ID)
=========================== */

const TOKEN = process.env.TOKEN; // TOKEN RAILWAY'DEN GELECEK
const REGISTER_CHANNEL_ID = "1473011750009049118";
const LOG_CHANNEL_ID = "1473023512871702548";
const MEMBER_ROLE_ID = "1473011792228913193";
const UNREGISTERED_ROLE_ID = "1473012248975769643";

/* =========================== */

client.once('clientReady', async () => {
  console.log(`${client.user.tag} aktif!`);

  const channel = await client.channels.fetch(REGISTER_CHANNEL_ID);

  const button = new ButtonBuilder()
    .setCustomId('register')
    .setLabel('Kayıt Ol')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder().addComponents(button);

  await channel.send({
    content: "Kayıt olmak için butona basın.",
    components: [row]
  });
});

client.on(Events.InteractionCreate, async (interaction) => {

  if (interaction.isButton() && interaction.customId === 'register') {

    const modal = new ModalBuilder()
      .setCustomId('registerModal')
      .setTitle('Kayıt Formu');

    const input = new TextInputBuilder()
      .setCustomId('isim')
      .setLabel('İsim Soyisim')
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const row = new ActionRowBuilder().addComponents(input);
    modal.addComponents(row);

    await interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId === 'registerModal') {

    const isim = interaction.fields.getTextInputValue('isim');

    const approve = new ButtonBuilder()
      .setCustomId(`approve_${interaction.user.id}_${isim}`)
      .setLabel('Onayla')
      .setStyle(ButtonStyle.Success);

    const reject = new ButtonBuilder()
      .setCustomId(`reject_${interaction.user.id}`)
      .setLabel('Reddet (Kick)')
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder().addComponents(approve, reject);

    const logChannel = await client.channels.fetch(LOG_CHANNEL_ID);

    await logChannel.send({
      content: `📌 Yeni Başvuru\nKullanıcı: <@${interaction.user.id}>\nİsim: ${isim}`,
      components: [row]
    });

    await interaction.reply({ 
      content: "Başvurun gönderildi.", 
      ephemeral: true 
    });
  }

  if (interaction.isButton() && interaction.customId.startsWith("approve_")) {

    await interaction.deferUpdate();

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator))
      return;

    const data = interaction.customId.split("_");
    const userId = data[1];
    const isim = data.slice(2).join("_");

    const member = await interaction.guild.members.fetch(userId);

    await member.setNickname(isim);
    await member.roles.add(MEMBER_ROLE_ID);
    await member.roles.remove(UNREGISTERED_ROLE_ID);

    await interaction.editReply({
      content: "✅ Onaylandı. Rol verildi ve kayıtsız rolü silindi.",
      components: []
    });
  }

  if (interaction.isButton() && interaction.customId.startsWith("reject_")) {

    await interaction.deferUpdate();

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator))
      return;

    const userId = interaction.customId.split("_")[1];
    const member = await interaction.guild.members.fetch(userId);

    await member.kick("Kayıt reddedildi");

    await interaction.editReply({
      content: "❌ Başvuru reddedildi ve kullanıcı kicklendi.",
      components: []
    });
  }

});

client.login(TOKEN);
